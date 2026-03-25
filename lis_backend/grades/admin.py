from django.contrib import admin
from .models import Grade


@admin.register(Grade)
class GradeAdmin(admin.ModelAdmin):
    list_display = ['learner', 'subject', 'quarter', 'school_year', 'score', 'remarks']
    list_filter = ['quarter', 'school_year', 'remarks']
    search_fields = ['learner__first_name', 'learner__last_name', 'subject__name']
