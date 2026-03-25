from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LearnerViewSet

router = DefaultRouter()
router.register(r'', LearnerViewSet, basename='learner')

urlpatterns = [
    path('', include(router.urls)),
]
