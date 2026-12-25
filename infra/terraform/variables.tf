variable "aws_region" {
  description = "AWS region to deploy Saturn.ai"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Resource prefix tag"
  type        = string
  default     = "saturn-ai"
}

variable "instance_type" {
  description = "EC2 instance size for Docker Compose stack"
  type        = string
  default     = "t3.small"
}

variable "ec2_key_name" {
  description = "Existing AWS EC2 Key Pair name for SSH + Ansible"
  type        = string
  default     = ""
}

variable "ssh_cidr" {
  description = "CIDR block allowed to SSH for Ansible configuration"
  type        = string
  default     = "0.0.0.0/0"
}

variable "enable_rds" {
  description = "Set true to also provision AWS RDS PostgreSQL 16 (otherwise Docker Compose runs local Postgres)"
  type        = bool
  default     = false
}

variable "db_username" {
  description = "RDS master username"
  type        = string
  default     = "saturn"
}

variable "db_password" {
  description = "RDS master password (pass via TF_VAR_db_password)"
  type        = string
  sensitive   = true
  default     = "change_me_in_prod"
}
