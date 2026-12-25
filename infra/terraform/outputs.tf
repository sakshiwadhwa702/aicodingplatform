output "server_public_ip" {
  description = "Public IPv4 of Saturn.ai EC2 instance (paste into infra/ansible/inventory.ini)"
  value       = aws_instance.saturn_app.public_ip
}

output "frontend_url" {
  description = "Next.js App Router UI URL"
  value       = "http://${aws_instance.saturn_app.public_ip}:3000"
}

output "backend_health_url" {
  description = "FastAPI /health endpoint URL"
  value       = "http://${aws_instance.saturn_app.public_ip}:8000/health"
}

output "rds_endpoint" {
  description = "Managed PostgreSQL endpoint (if enable_rds = true)"
  value       = var.enable_rds ? aws_db_instance.saturn_postgres[0].endpoint : "using-docker-compose-postgres"
}
