output "db_instance_endpoint" {
  value       = aws_db_instance.postgres.endpoint
  description = "The database endpoint"
}

output "db_instance_address" {
  value       = aws_db_instance.postgres.address
  description = "The database hostname"
}

output "db_security_group_id" {
  value       = aws_security_group.db_sg.id
  description = "The database security group ID"
}
