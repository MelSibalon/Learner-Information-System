"""
Root URL configuration for lis_backend.
All API endpoints are prefixed with /api/.
"""

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/learners/', include('learners.urls')),
    path('api/academics/', include('academics.urls')),
    path('api/grades/', include('grades.urls')),
    path('api/attendance/', include('attendance.urls')),
]
