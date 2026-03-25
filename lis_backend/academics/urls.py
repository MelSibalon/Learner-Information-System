from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SubjectViewSet, SectionViewSet, EnrollmentViewSet

router = DefaultRouter()
router.register(r'subjects', SubjectViewSet, basename='subject')
router.register(r'sections', SectionViewSet, basename='section')
router.register(r'enrollments', EnrollmentViewSet, basename='enrollment')

urlpatterns = [
    path('', include(router.urls)),
]
