variable "environment" {
  type        = string
  description = "The environment name"
}

variable "vpc_id" {
  type        = string
  description = "VPC ID where the DB should be created"
}

variable "subnet_ids" {
  type        = list(string)
  description = "Subnet IDs for the DB subnet group"
}

variable "allowed_security_groups" {
  type        = list(string)
  description = "Security groups allowed to access the database"
  default     = []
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
