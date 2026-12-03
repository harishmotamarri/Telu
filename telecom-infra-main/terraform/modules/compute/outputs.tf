output "ecs_cluster_id" {
  value       = aws_ecs_cluster.main.id
  description = "The ID of the ECS cluster"
}

output "ecs_cluster_name" {
  value       = aws_ecs_cluster.main.name
  description = "The Name of the ECS cluster"
}

output "ecs_tasks_security_group_id" {
  value       = aws_security_group.ecs_tasks.id
  description = "The security group ID for ECS tasks"
}

output "ecs_execution_role_arn" {
  value       = aws_iam_role.ecs_execution_role.arn
  description = "The execution role ARN for ECS tasks"
}
