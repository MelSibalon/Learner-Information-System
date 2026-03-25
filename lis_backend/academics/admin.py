from django.contrib import admin
from .models import Subject, Section, Enrollment


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'grade_level', 'units']
    list_filter = ['grade_level']
    search_fields = ['code', 'name']


@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ['name', 'grade_level', 'adviser', 'room', 'school_year']
    list_filter = ['grade_level', 'school_year']


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['learner', 'section', 'school_year', 'status', 'enrolled_at']
    list_filter = ['status', 'school_year']
    search_fields = ['learner__first_name', 'learner__last_name']
