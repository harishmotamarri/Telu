output "alb_dns_name" {
  value       = aws_alb.main.dns_name
  description = "The DNS name of the load balancer"
}

output "alb_security_group_id" {
  value       = aws_security_group.alb.id
  description = "The security group ID of the load balancer"
}

output "alb_target_group_arn" {
  value       = aws_alb_target_group.app.arn
  description = "The ARN of the ALB target group"
}
