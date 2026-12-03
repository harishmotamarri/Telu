variable "environment" {
  type        = string
  description = "The environment name"
}

variable "vpc_id" {
  type        = string
  description = "VPC ID where the ALB will live"
}

variable "public_subnet_ids" {
  type        = list(string)
  description = "Subnet IDs for the public subnets"
}

variable "container_port" {
  type        = number
  description = "Port the target group routes traffic to"
  default     = 8000
}

variable "health_check_path" {
  type        = string
  description = "Path for ALB health checks"
  default     = "/health"
}
