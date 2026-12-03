variable "environment" {
  type        = string
  description = "The environment name"
}

variable "vpc_id" {
  type        = string
  description = "VPC ID where the ECS resources will live"
}

variable "container_port" {
  type        = number
  description = "Port exposed by the containers"
  default     = 8000
}

variable "alb_security_groups" {
  type        = list(string)
  description = "Security groups allowed to send traffic to the ECS tasks"
  default     = []
}
