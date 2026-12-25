terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# Default VPC for quick beginner AWS launch
data "aws_vpc" "default" {
  default = true
}

# Latest Ubuntu 22.04 LTS AMI
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

resource "aws_security_group" "saturn_sg" {
  name        = "${var.project_name}-sg"
  description = "Allow SSH, HTTP, Next.js (3000), and FastAPI (8000) for Saturn.ai"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    description = "SSH access for Ansible"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.ssh_cidr]
  }

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "Next.js Frontend"
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "FastAPI Backend"
    from_port   = 8000
    to_port     = 8000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "${var.project_name}-sg"
    Project = var.project_name
  }
}

resource "aws_instance" "saturn_app" {
  ami                         = data.aws_ami.ubuntu.id
  instance_type               = var.instance_type
  key_name                    = var.ec2_key_name != "" ? var.ec2_key_name : null
  vpc_security_group_ids      = [aws_security_group.saturn_sg.id]
  associate_public_ip_address = true

  root_block_device {
    volume_size = 24
    volume_type = "gp3"
  }

  user_data = <<-EOF
    #!/bin/bash
    apt-get update -y
    apt-get install -y docker.io docker-compose-v2 git curl
    systemctl enable --now docker
    usermod -aG docker ubuntu
  EOF

  tags = {
    Name    = "${var.project_name}-server"
    Project = var.project_name
    Managed = "Terraform"
  }
}

# Optional Managed AWS RDS PostgreSQL 16 (enable via enable_rds = true)
resource "aws_security_group" "saturn_rds_sg" {
  count       = var.enable_rds ? 1 : 0
  name        = "${var.project_name}-rds-sg"
  description = "Allow PostgreSQL access from Saturn.ai EC2 host"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.saturn_sg.id]
  }
}

resource "aws_db_instance" "saturn_postgres" {
  count                  = var.enable_rds ? 1 : 0
  identifier             = "${var.project_name}-db"
  engine                 = "postgres"
  engine_version         = "16.3"
  instance_class         = "db.t3.micro"
  allocated_storage      = 20
  db_name                = "saturn_ai"
  username               = var.db_username
  password               = var.db_password
  vpc_security_group_ids = [aws_security_group.saturn_rds_sg[0].id]
  skip_final_snapshot    = true
  publicly_accessible    = false
}
