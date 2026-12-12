from django.contrib import admin
from events.models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("id", "event_code", "name", "venue", "category", "date_time", "seats_available")
    search_fields = ("event_code", "name", "venue", "category")
