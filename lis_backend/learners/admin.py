from django.contrib import admin
from .models import Learner


@admin.register(Learner)
class LearnerAdmin(admin.ModelAdmin):
    list_display = ['learner_id', 'full_name', 'grade_level', 'section', 'gender', 'status', 'enrolled_date']
    list_filter = ['grade_level', 'gender', 'status']
    search_fields = ['learner_id', 'first_name', 'last_name']
    ordering = ['last_name', 'first_name']
