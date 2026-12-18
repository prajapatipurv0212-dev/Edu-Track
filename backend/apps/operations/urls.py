from django.urls import path
from .views import (
    AssignmentDetailView,
    AssignmentSubmissionFileView,
    AssignmentSubmissionsView,
    AssignmentSubmitView,
    AssignmentsView,
    AttendanceBulkView,
    AttendanceDefaultersView,
    AttendanceRecordDetailView,
    AttendanceSheetView,
    GradeStudentAssignmentView,
    GradeSubmissionView,
    StudentAttendanceView,
    TimetableDetailView,
    TimetableView,
)

urlpatterns = [
    path('attendance/sheet', AttendanceSheetView.as_view()),
    path('attendance/bulk', AttendanceBulkView.as_view()),
    path('attendance/defaulters', AttendanceDefaultersView.as_view()),
    path('attendance/student/<int:student_id>', StudentAttendanceView.as_view()),
    path('attendance/records/<int:att_id>', AttendanceRecordDetailView.as_view()),

    path('timetable', TimetableView.as_view()),
    path('timetable/<int:slot_id>', TimetableDetailView.as_view()),

    path('assignments', AssignmentsView.as_view()),
    path('assignments/<int:assignment_id>', AssignmentDetailView.as_view()),
    path('assignments/<int:assignment_id>/submit', AssignmentSubmitView.as_view()),
    path('assignments/<int:assignment_id>/submissions', AssignmentSubmissionsView.as_view()),
    path('assignments/<int:assignment_id>/grade', GradeStudentAssignmentView.as_view()),
    path('assignments/submissions/<int:submission_id>/grade', GradeSubmissionView.as_view()),
    path('assignments/submissions/<int:submission_id>/file', AssignmentSubmissionFileView.as_view()),
]
