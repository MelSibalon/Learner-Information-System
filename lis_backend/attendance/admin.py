from django.contrib import admin
from .models import AttendanceRecord


@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ['learner', 'section', 'date', 'status', 'recorded_at']
    list_filter = ['status', 'date']
    search_fields = ['learner__first_name', 'learner__last_name']
    ordering = ['-date']
