variable "aws_region" {
  type        = string
  description = "AWS Region to deploy to"
  default     = "us-east-1"
}

variable "environment" {
  type        = string
  description = "Environment name"
  default     = "dev"
}

variable "vpc_cidr" {
  type        = string
  description = "CIDR block for the VPC"
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  type        = list(string)
  description = "CIDR blocks for public subnets"
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  type        = list(string)
  description = "CIDR blocks for private subnets"
  default     = ["10.0.10.0/24", "10.0.11.0/24"]
}

variable "availability_zones" {
  type        = list(string)
  description = "Availability zones for subnets"
  default     = ["us-east-1a", "us-east-1b"]
}

variable "container_port" {
  type        = number
  description = "Port exposed by the containers"
  default     = 8000
}

variable "health_check_path" {
  type        = string
  description = "Path for ALB health checks"
  default     = "/health"
}

variable "db_instance_class" {
  type        = string
  description = "The instance type of the RDS database"
  default     = "db.t3.micro"
}

variable "db_name" {
  type        = string
  description = "The database name"
  default     = "telecom_complaints"
}

variable "db_username" {
  type        = string
  description = "The master username for the database"
  default     = "postgres"
}

variable "db_password" {
  type        = string
  description = "The master password for the database"
  sensitive   = true
}
