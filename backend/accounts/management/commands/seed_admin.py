"""Management command to idempotently create the default Admin account."""
import os
from django.core.management.base import BaseCommand
from accounts.services import AuthService


class Command(BaseCommand):
    help = "Create default admin account if it does not exist."

    def handle(self, *args: object, **options: object) -> None:
        name = os.environ.get("ADMIN_NAME", "System Admin")
        email = os.environ.get("ADMIN_EMAIL", "admin@eventbook.local")
        password = os.environ.get("ADMIN_PASSWORD", "Admin@12345")

        user, created = AuthService.seed_admin(name=name, email=email, password=password)
        if created:
            self.stdout.write(self.style.SUCCESS(f"Created admin user: {user.email}"))
        else:
            self.stdout.write(f"Admin user already exists: {user.email}")
