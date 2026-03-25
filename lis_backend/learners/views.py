from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Learner
from .serializers import LearnerSerializer, LearnerListSerializer


class LearnerViewSet(viewsets.ModelViewSet):
    queryset = Learner.objects.all()
    serializer_class = LearnerSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'learner_id', 'grade_level']
    ordering_fields = ['last_name', 'first_name', 'grade_level', 'enrolled_date']
    ordering = ['last_name']

    def get_serializer_class(self):
        if self.action == 'list':
            return LearnerListSerializer
        return LearnerSerializer

    def get_queryset(self):
        queryset = Learner.objects.all()
        grade_level = self.request.query_params.get('grade_level')
        status = self.request.query_params.get('status')
        gender = self.request.query_params.get('gender')
        if grade_level:
            queryset = queryset.filter(grade_level=grade_level)
        if status:
            queryset = queryset.filter(status=status)
        if gender:
            queryset = queryset.filter(gender=gender)
        return queryset

    @action(detail=False, methods=['get'])
    def stats(self, request):
        total = Learner.objects.count()
        active = Learner.objects.filter(status='Active').count()
        male = Learner.objects.filter(gender='M').count()
        female = Learner.objects.filter(gender='F').count()
        return Response({
            'total': total,
            'active': active,
            'inactive': total - active,
            'male': male,
            'female': female,
        })
