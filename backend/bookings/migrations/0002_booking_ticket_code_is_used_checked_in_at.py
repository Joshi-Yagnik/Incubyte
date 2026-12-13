"""Add unique ticket_code, is_used, and checked_in_at fields to Booking."""
import secrets
from django.db import migrations, models


def populate_existing_ticket_codes(apps, schema_editor) -> None:
    Booking = apps.get_model("bookings", "Booking")
    used_codes = set(
        Booking.objects.exclude(ticket_code__isnull=True)
        .exclude(ticket_code="")
        .values_list("ticket_code", flat=True)
    )
    for booking in Booking.objects.all():
        if not booking.ticket_code:
            while True:
                candidate = str(secrets.randbelow(90_000_000) + 10_000_000)
                if candidate not in used_codes:
                    used_codes.add(candidate)
                    booking.ticket_code = candidate
                    booking.save(update_fields=["ticket_code"])
                    break


class Migration(migrations.Migration):
    dependencies = [
        ("bookings", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="booking",
            name="ticket_code",
            field=models.CharField(max_length=16, null=True),
        ),
        migrations.AddField(
            model_name="booking",
            name="is_used",
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name="booking",
            name="checked_in_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.RunPython(populate_existing_ticket_codes, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="booking",
            name="ticket_code",
            field=models.CharField(max_length=16, unique=True),
        ),
    ]
