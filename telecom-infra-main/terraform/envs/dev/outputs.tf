output "vpc_id" {
  value       = module.vpc.vpc_id
  description = "The ID of the VPC"
}

output "public_subnet_ids" {
  value       = module.vpc.public_subnet_ids
  description = "List of IDs of public subnets"
}

output "alb_dns_name" {
  value       = module.load_balancer.alb_dns_name
  description = "The DNS name of the load balancer"
}

output "db_instance_endpoint" {
  value       = module.db.db_instance_endpoint
  description = "The database endpoint"
}
