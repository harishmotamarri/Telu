module "vpc" {
  source = "../../modules/vpc"

  environment          = var.environment
  vpc_cidr             = var.vpc_cidr
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
  availability_zones   = var.availability_zones
}

module "load_balancer" {
  source = "../../modules/load_balancer"

  environment       = var.environment
  vpc_id            = module.vpc.vpc_id
  public_subnet_ids = module.vpc.public_subnet_ids
  container_port    = var.container_port
  health_check_path = var.health_check_path
}

module "compute" {
  source = "../../modules/compute"

  environment         = var.environment
  vpc_id              = module.vpc.vpc_id
  container_port      = var.container_port
  alb_security_groups = [module.load_balancer.alb_security_group_id]
}

module "db" {
  source = "../../modules/db"

  environment             = var.environment
  vpc_id                  = module.vpc.vpc_id
  subnet_ids              = module.vpc.private_subnet_ids
  allowed_security_groups = [module.compute.ecs_tasks_security_group_id]
  db_instance_class       = var.db_instance_class
  db_name                 = var.db_name
  db_username             = var.db_username
  db_password             = var.db_password
}
