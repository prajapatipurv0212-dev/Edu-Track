-- EduTrack Seed Data (Synced from backend/db.sqlite3)
USE `edutrack-db`;
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE audit_logs;
TRUNCATE TABLE announcements;
TRUNCATE TABLE marks;
TRUNCATE TABLE exam_subjects;
TRUNCATE TABLE exams;
TRUNCATE TABLE assignment_submissions;
TRUNCATE TABLE assignments;
TRUNCATE TABLE timetable;
TRUNCATE TABLE attendance;
TRUNCATE TABLE teacher_assignments;
TRUNCATE TABLE teachers;
TRUNCATE TABLE student_guardian;
TRUNCATE TABLE guardians;
TRUNCATE TABLE students;
TRUNCATE TABLE class_subjects;
TRUNCATE TABLE subjects;
TRUNCATE TABLE sections;
TRUNCATE TABLE classes;
TRUNCATE TABLE academic_sessions;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO users (id, full_name, email, password_hash, role, phone, is_active, last_login_at, created_at, updated_at) VALUES
(1, 'Purv Prajapati', 'admin@edutrack.edu', '$2b$10$lJa94SPEYw0mY1H75q95geO1rxyX.RuAwcxYyPuUTTA37v6f12CCe', 'admin', '9810000001', 1, '2026-12-18 08:59:43', '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(60, 'Heer Prajapati', 'heerprajapati017@gmail.com', '$2b$10$jYJQY1YJ2OSChOIcNqmoROBxN1YYN0nFwOd5cCGsK5nCc8Bmh9M8C', 'student', NULL, 1, '2026-12-17 13:12:13', '2026-12-17 13:10:37', '2026-12-17 13:10:37'),
(62, 'Bhanvna ben', 'bhavnaben@gmail.com', '$2b$10$M.KIyt/VMIOQrctwOtM4QOt12UJDLNcBLHZY9zWca0v29hDDzArQK', 'parent', '7984399768', 1, '2026-12-17 13:17:25', '2026-12-17 13:16:56', '2026-12-17 13:16:56'),
(63, 'Jani Jainil', 'jnjani17@gmail.com', '$2b$10$F2LzKXbBnvSbnsaYvx9o1u6DCfrmeDNkp7M1mCoR6Vxz6QOxQ5j5G', 'student', NULL, 1, NULL, '2026-12-17 13:31:06', '2026-12-17 13:31:06'),
(64, 'Nileshkumar', 'nileshbhai@gmail.com', '$2b$10$jbELH/uz8tGHk8BGVUQEZOPXJ3.xXK2rm/UcNaPuRqKbGyVyVK24e', 'parent', '1234567890', 1, NULL, '2026-12-17 13:31:06', '2026-12-17 13:31:06'),
(65, 'Amee Shah', 'ameeshah@gmail.com', '$2b$10$pmAtJQVGwwUXzT4qNieuneoiexxa/hbDi44FXQ1FoToWExivAq3IS', 'student', NULL, 1, NULL, '2026-12-17 13:33:29', '2026-12-17 13:33:29'),
(66, 'Jatinbhai', 'jatinbhai@gmail.com', '$2b$10$PDVQRcHUM3JgLwuAAgc.pO4VP.3C8z731bbz.s.PknELqYOjAwula', 'parent', '7894561236', 1, NULL, '2026-12-17 13:33:29', '2026-12-17 13:33:29'),
(67, 'Dhruvi prjapati', 'dhruviprajapati@gmail.com', '$2b$10$yiV.4gCM1cEZE7Ir9vn8MOk5CZr9aiXBgPXTReLyghwVmZo9g4IrW', 'student', NULL, 1, '2026-12-18 09:13:48', '2026-12-17 13:35:03', '2026-12-17 13:35:03'),
(68, 'Arvindbhai', 'arvindbhai2015@gmail.com', '$2b$10$H.Dnb2sD9zBKpCP4tNOddeqmmdZpIVbamIDLPx9G2CLMNVXxC.szu', 'parent', '4561237892', 1, NULL, '2026-12-17 13:35:03', '2026-12-17 13:35:03'),
(69, 'Navya prajapati', 'navya@gmail.com', '$2b$10$yR2TXa8Ju/ZNsr4MDMVZaOC2.4QPJy8NvXaj5hY4nIZhSZ1W//gNy', 'student', NULL, 1, NULL, '2026-12-17 13:36:41', '2026-12-17 13:36:41'),
(70, 'Jitendra prajapati', 'jitu@gmail.com', '$2b$10$EgB436Xgo3fT6czks6CQEusfidZY9zhcNjlC1zJq/IyD9LcD0ySrO', 'parent', '4568123835', 1, NULL, '2026-12-17 13:36:41', '2026-12-17 13:36:41'),
(71, 'Dr. Chandrakant patel', 'drcd@gmail.com', '$2b$10$zjJe/6oznznYnRqu7QzVEOGRDkMOYIVzzhy/LnR9cepNsBMmYu/5S', 'teacher', NULL, 1, '2026-12-17 16:10:19', '2026-12-17 15:43:58', '2026-12-17 15:43:58'),
(72, 'Dr. Aruna Gujar', 'drag@gmail.com', '$2b$10$ZLVR6F8TbyhAVJPASeh1FOipxzxqmxCofCE1czrOL7JHamNcaO7Ki', 'teacher', NULL, 1, NULL, '2026-12-17 15:46:31', '2026-12-17 15:46:31'),
(73, 'Dr. Sanjay Patel', 'drsp@gmail.com', '$2b$10$P.rKoTWtq30tpJxELHRXSe/n067/0vbMoPbPp32Ah3OL3T24fPDg6', 'teacher', NULL, 1, NULL, '2026-12-17 15:48:30', '2026-12-17 15:48:30'),
(74, 'Dr.Vishnuba Chavada', 'drvc@gmail.com', '$2b$10$gFVai7QPuNek7udwwf.BEuKA44B58JNe3iJLaTmoFISefuGHwGFhm', 'teacher', NULL, 1, NULL, '2026-12-17 15:52:25', '2026-12-17 15:52:25'),
(75, 'Priyanshi patel', 'priyanshi@mail.com', '$2b$10$SBr7vUOg3b.5IuZHPhMkt.nB9ZZFx3Ift4kiKlFmHq9FwiHQROhjm', 'teacher', NULL, 1, '2026-12-18 09:11:46', '2026-12-17 15:53:29', '2026-12-17 15:53:29');

INSERT INTO academic_sessions (id, name, start_date, end_date, is_current, is_active, created_at, updated_at) VALUES
(1, '2026-27', '2026-07-01', '2027-06-30', 1, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24');

INSERT INTO classes (id, session_id, name, code, is_active, created_at, updated_at) VALUES
(1, 1, 'MCA Semester 1', 'MCA-S1', 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(2, 1, 'MCA Semester 2', 'MCA-S2', 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(3, 1, 'MCA Semester 3', 'MCA-S3', 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(4, 1, 'MCA Semester 4', 'MCA-S4', 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24');

INSERT INTO sections (id, class_id, name, capacity, is_active, created_at, updated_at) VALUES
(1, 1, 'A', 40, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(2, 1, 'B', 40, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(3, 2, 'A', 40, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(4, 2, 'B', 40, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(5, 3, 'A', 40, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(6, 3, 'B', 40, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(7, 4, 'A', 40, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(8, 4, 'B', 40, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24');

INSERT INTO subjects (id, code, name, credits, is_active, created_at, updated_at) VALUES
(1, 'CS101', 'spring', 4, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(2, 'CS102', 'Machin Learning', 4, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(3, 'CS103', 'Big-Data', 4, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(4, 'CS104', 'Artificial Intelligence', 3, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(5, 'CS105', 'Docker', 4, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(6, 'CS106', 'Software Engineering', 3, 0, '2026-12-17 13:03:24', '2026-12-17 13:03:24');

INSERT INTO class_subjects (id, class_id, subject_id, is_active, created_at, updated_at) VALUES
(1, 1, 1, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(2, 1, 2, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(3, 1, 3, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(4, 1, 5, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(5, 2, 2, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(6, 2, 3, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(7, 2, 4, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(8, 2, 6, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(9, 3, 1, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(10, 3, 4, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(11, 3, 5, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(12, 3, 6, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(13, 4, 2, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(14, 4, 4, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(15, 4, 5, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(16, 4, 6, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24');

INSERT INTO students (id, user_id, admission_no, roll_no, class_id, section_id, date_of_birth, gender, address, admission_date, is_active, created_at, updated_at) VALUES
(31, 60, 'ADM2026586', '61', 4, 8, NULL, 'Male', NULL, '2026-12-17', 1, '2026-12-17 13:10:37', '2026-12-17 13:10:37'),
(32, 63, 'ADM2026167', '17', 4, 7, NULL, 'Male', NULL, '2026-12-17', 1, '2026-12-17 13:31:06', '2026-12-17 13:31:06'),
(33, 65, 'ADM2026474', '75', 4, 8, NULL, 'Male', NULL, '2026-12-17', 1, '2026-12-17 13:33:29', '2026-12-17 13:33:29'),
(34, 67, 'ADM2026954', '10', 4, 7, NULL, 'Male', NULL, '2026-12-17', 1, '2026-12-17 13:35:03', '2026-12-17 13:35:03'),
(35, 69, 'ADM2026724', '46', 4, 8, NULL, 'Male', NULL, '2026-12-17', 1, '2026-12-17 13:36:41', '2026-12-17 13:36:41');

INSERT INTO guardians (id, user_id, occupation, address, is_active, created_at, updated_at) VALUES
(22, 62, 'Teacher', NULL, 1, '2026-12-17 13:16:56', '2026-12-17 13:16:56'),
(23, 64, NULL, NULL, 1, '2026-12-17 13:31:06', '2026-12-17 13:31:06'),
(24, 66, NULL, NULL, 1, '2026-12-17 13:33:29', '2026-12-17 13:33:29'),
(25, 68, NULL, NULL, 1, '2026-12-17 13:35:03', '2026-12-17 13:35:03'),
(26, 70, NULL, NULL, 1, '2026-12-17 13:36:41', '2026-12-17 13:36:41');

INSERT INTO student_guardian (id, student_id, guardian_id, relationship, is_primary, created_at, updated_at) VALUES
(32, 31, 22, 'Mother', 1, '2026-12-17 13:16:56', '2026-12-17 13:16:56'),
(33, 32, 23, 'Father', 1, '2026-12-17 13:31:06', '2026-12-17 13:31:06'),
(34, 33, 24, 'Father', 1, '2026-12-17 13:33:29', '2026-12-17 13:33:29'),
(35, 34, 25, 'Father', 1, '2026-12-17 13:35:03', '2026-12-17 13:35:03'),
(36, 35, 26, 'Father', 1, '2026-12-17 13:36:41', '2026-12-17 13:36:41');

INSERT INTO teachers (id, user_id, employee_code, department, qualification, joining_date, is_active, created_at, updated_at) VALUES
(9, 71, 'Teacher2101', 'Computer Applications', 'Spring', '2026-12-17', 1, '2026-12-17 15:43:58', '2026-12-17 15:43:58'),
(10, 72, 'Teacher2102', 'Computer Applications', 'Machin Learning', '2026-12-17', 1, '2026-12-17 15:46:31', '2026-12-17 15:46:31'),
(11, 73, 'Teacher2103', 'Computer Applications', 'Big-Data', '2026-12-17', 1, '2026-12-17 15:48:30', '2026-12-17 15:48:30'),
(12, 74, 'Teacher2104', 'Computer Applications', 'Artificial Intelligence ', '2026-12-17', 1, '2026-12-17 15:52:25', '2026-12-17 15:52:25'),
(13, 75, 'Teacher2105', 'Computer Applications', 'Docker', '2026-12-17', 1, '2026-12-17 15:53:29', '2026-12-17 15:53:29');

INSERT INTO teacher_assignments (id, teacher_id, class_id, section_id, subject_id, is_active, created_at, updated_at) VALUES
(33, 10, 1, 1, 2, 1, '2026-12-18 08:39:43', '2026-12-18 08:39:43'),
(34, 13, 4, 7, 5, 1, '2026-12-18 08:42:44', '2026-12-18 08:42:44'),
(35, 12, 1, 1, 4, 1, '2026-12-18 08:43:11', '2026-12-18 08:43:11'),
(36, 11, 1, 1, 3, 1, '2026-12-18 08:43:24', '2026-12-18 08:43:24'),
(38, 13, 1, 1, 1, 0, '2026-12-18 08:43:43', '2026-12-18 08:43:43'),
(40, 9, 4, 8, 1, 1, '2026-12-18 08:52:01', '2026-12-18 08:52:01');

INSERT INTO attendance (id, student_id, class_id, section_id, attendance_date, status, remarks, marked_by, created_at, updated_at) VALUES
(601, 34, 4, 7, '2026-12-17', 'present', NULL, 1, '2026-12-17 14:36:29', '2026-12-18 08:23:47'),
(602, 32, 4, 7, '2026-12-17', 'present', NULL, 1, '2026-12-17 14:36:29', '2026-12-17 14:36:29'),
(603, 35, 4, 8, '2026-12-17', 'absent', NULL, 1, '2026-12-17 14:36:47', '2026-12-17 14:36:47'),
(604, 31, 4, 8, '2026-12-17', 'present', NULL, 1, '2026-12-17 14:36:47', '2026-12-17 14:36:47'),
(605, 33, 4, 8, '2026-12-17', 'late', NULL, 1, '2026-12-17 14:36:47', '2026-12-17 14:36:47'),
(606, 34, 4, 7, '2026-12-18', 'present', NULL, 75, '2026-12-18 08:25:03', '2026-12-18 08:25:03'),
(608, 32, 4, 7, '2026-12-18', 'present', NULL, 75, '2026-12-18 08:45:38', '2026-12-18 08:45:38');

INSERT INTO timetable (id, class_id, section_id, subject_id, teacher_id, day_of_week, period_number, start_time, end_time, room_no, is_active, created_at, updated_at) VALUES
(170, 4, 7, 5, 13, 'Monday', 1, '09:00', '09:55', NULL, 1, '2026-12-18 09:01:12', '2026-12-18 09:01:12'),
(171, 4, 7, 1, 9, 'Monday', 2, '10:00', '10:55', NULL, 1, '2026-12-18 09:01:46', '2026-12-18 09:01:46');

INSERT INTO assignments (id, title, description, class_id, section_id, subject_id, teacher_id, due_date, max_marks, is_active, created_at, updated_at) VALUES
(7, 'Probe HW Edited', 'Solve Q1-Q3', 1, 1, 1, 13, '2026-12-28', 25.0, 0, '2026-12-18 08:51:15', '2026-12-18 08:51:15'),
(8, 'Probe HW Edited', 'Solve Q1-Q3', 4, 8, 1, 13, '2026-12-28', 25.0, 0, '2026-12-18 08:52:01', '2026-12-18 08:52:01'),
(9, 'Containerizing a Web Application with Docker', 'Containerize a simple web application using Docker. Write a Dockerfile, build and run the image, and use Docker Compose to run the app alongside a database with persistent storage. Finally, push your image to Docker Hub and document the steps in a README', 4, 7, 5, 13, '2026-12-18', 20.0, 0, '2026-12-18 08:54:57', '2026-12-18 08:54:57');

INSERT INTO assignment_submissions (id, assignment_id, student_id, submission_text, submission_link, submitted_at, submission_status, marks_obtained, feedback, graded_by, graded_at, created_at, updated_at, submission_file, submission_file_name) VALUES
(6, 8, 35, NULL, NULL, '2026-12-18 08:52:01', 'on_time', 22.0, 'Well done', 1, '2026-12-18 08:52:01', '2026-12-18 08:52:01', '2026-12-18 08:52:01', NULL, NULL),
(8, 9, 34, 'Created a Dockerfile for a simple web app, built the image with docker build -t myapp ., and ran it with docker run -p 3000:3000 myapp. The app works in the browser, and the image is pushed to Docker Hub.', NULL, '2026-12-18 09:04:59', 'on_time', 20.0, 'good', 75, '2026-12-18 09:13:22', '2026-12-18 09:04:59', '2026-12-18 09:13:22', 'uploads/assignments/9_34_78e17fa7_infosys_being_php.pdf', 'infosys being php.pdf');

INSERT INTO exams (id, session_id, name, exam_type, start_date, end_date, is_published, is_active, created_at, updated_at) VALUES
(1, 1, 'Mid-Term Examination Dec 2026', 'mid_term', '2026-12-01', '2026-12-06', 1, 1, '2026-12-17 13:03:24', '2026-12-17 13:03:24');

INSERT INTO exam_subjects (id, exam_id, class_id, subject_id, exam_date, max_marks, pass_marks, created_at, updated_at) VALUES
(1, 1, 1, 1, '2026-12-01', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(2, 1, 1, 2, '2026-12-02', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(3, 1, 1, 3, '2026-12-03', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(4, 1, 1, 5, '2026-12-04', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(5, 1, 2, 2, '2026-12-01', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(6, 1, 2, 3, '2026-12-02', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(7, 1, 2, 4, '2026-12-03', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(8, 1, 2, 6, '2026-12-04', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(9, 1, 3, 1, '2026-12-01', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(10, 1, 3, 4, '2026-12-02', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(11, 1, 3, 5, '2026-12-03', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(12, 1, 3, 6, '2026-12-04', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(13, 1, 4, 2, '2026-12-01', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(14, 1, 4, 4, '2026-12-02', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(15, 1, 4, 5, '2026-12-03', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(16, 1, 4, 6, '2026-12-04', 100.0, 40.0, '2026-12-17 13:03:24', '2026-12-17 13:03:24');

INSERT INTO marks (id, exam_subject_id, student_id, marks_obtained, remarks, entered_by, created_at, updated_at) VALUES
(122, 16, 34, 50.0, 'bad performance', 1, '2026-12-18 08:19:12', '2026-12-18 08:19:12'),
(123, 16, 32, 90.0, 'good keep it well', 1, '2026-12-18 08:19:12', '2026-12-18 08:19:12'),
(124, 16, 35, 40.0, 'fail', 1, '2026-12-18 08:20:52', '2026-12-18 08:20:52'),
(125, 16, 31, 85.0, 'first class good performance', 1, '2026-12-18 08:20:52', '2026-12-18 08:20:52'),
(126, 16, 33, 70.0, 'good', 1, '2026-12-18 08:20:52', '2026-12-18 08:20:52'),
(127, 15, 34, 50.0, NULL, 75, '2026-12-18 08:45:03', '2026-12-18 08:45:03'),
(128, 15, 32, 70.0, NULL, 75, '2026-12-18 08:45:03', '2026-12-18 08:45:03');

INSERT INTO announcements (id, title, content, target_type, target_role, target_class_id, expires_at, created_by, is_active, created_at, updated_at) VALUES
(1, 'Winter Academic Schedule Update', 'Classes will resume regular practical lab hours from Monday 9:00 AM across all MCA blocks.', 'all', NULL, NULL, '2027-01-31 23:59:59', 1, 0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(2, 'Faculty Marks Submission Reminder', 'All faculty members are requested to verify Mid-Term marks and attendance registers by Friday.', 'role', 'teacher', NULL, '2027-01-15 23:59:59', 1, 0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(3, 'MCA Semester 1 Coding Bootcamp', 'Mandatory algorithmic problem-solving workshop for MCA Semester 1 students in Lab-2.', 'class', NULL, 1, '2027-01-20 23:59:59', 1, 0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(4, 'Parent-Teacher Meeting Notice', 'PTM for Mid-Term progress review is scheduled on Saturday from 10:00 AM to 1:00 PM.', 'role', 'parent', NULL, '2027-01-25 23:59:59', 1, 0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(5, 'Library Book Return Reminder', 'Students must return or renew semester reference books before the end of December.', 'role', 'student', NULL, '2027-01-10 23:59:59', 1, 0, '2026-12-17 13:03:24', '2026-12-17 13:03:24'),
(6, 'winter party avilable', 'all are come ', 'all', NULL, NULL, NULL, 1, 0, '2026-12-17 15:38:50', '2026-12-17 15:38:50');

INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, details, ip_address, created_at) VALUES
(1, 1, 'SEED_INITIALIZED', 'system', '1', '{"note": "Initial demo seed created"}', '127.0.0.1', '2026-12-17 13:03:24'),
(2, NULL, 'ATTENDANCE_BULK_MARKED', 'attendance', 'section:1', '{"date": "2026-12-15", "count": 5}', '127.0.0.1', '2026-12-17 13:03:24'),
(3, NULL, 'MARKS_UPDATED', 'marks', 'exam:1', '{"exam_id": 1, "subject_id": 1}', '127.0.0.1', '2026-12-17 13:03:24'),
(4, 1, 'USER_DELETED', 'users', '59', '{"email": "parent20@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 13:08:43'),
(5, 1, 'USER_DELETED', 'users', '58', '{"email": "parent19@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 13:08:50'),
(6, 1, 'STUDENT_DELETED', 'students', '21', NULL, '127.0.0.1', '2026-12-17 13:09:17'),
(7, 1, 'STUDENT_DELETED', 'students', '20', NULL, '127.0.0.1', '2026-12-17 13:09:23'),
(8, 1, 'STUDENT_ADMITTED', 'students', '31', '{"admissionNo": "ADM2026586", "email": "heerprajapati017@gmail.com"}', '127.0.0.1', '2026-12-17 13:10:37'),
(9, 1, 'USER_CREATED', 'users', '61', '{"email": "testparent.e2e@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 13:14:50'),
(10, 1, 'USER_DELETED', 'users', '61', '{"email": "testparent.e2e@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 13:14:50'),
(11, 1, 'GUARDIAN_LINKED', 'student_guardian', '31:22', '{"email": "bhavnaben@gmail.com"}', '127.0.0.1', '2026-12-17 13:16:56'),
(12, 1, 'STUDENT_DELETED', 'students', '30', NULL, '127.0.0.1', '2026-12-17 13:27:28'),
(13, 1, 'STUDENT_DELETED', 'students', '29', NULL, '127.0.0.1', '2026-12-17 13:27:33'),
(14, 1, 'STUDENT_DELETED', 'students', '28', NULL, '127.0.0.1', '2026-12-17 13:27:38'),
(15, 1, 'STUDENT_DELETED', 'students', '27', NULL, '127.0.0.1', '2026-12-17 13:27:42'),
(16, 1, 'STUDENT_DELETED', 'students', '26', NULL, '127.0.0.1', '2026-12-17 13:27:46'),
(17, 1, 'STUDENT_DELETED', 'students', '25', NULL, '127.0.0.1', '2026-12-17 13:27:50'),
(18, 1, 'STUDENT_DELETED', 'students', '24', NULL, '127.0.0.1', '2026-12-17 13:27:53'),
(19, 1, 'STUDENT_DELETED', 'students', '23', NULL, '127.0.0.1', '2026-12-17 13:27:56'),
(20, 1, 'STUDENT_DELETED', 'students', '22', NULL, '127.0.0.1', '2026-12-17 13:28:00'),
(21, 1, 'STUDENT_DELETED', 'students', '19', NULL, '127.0.0.1', '2026-12-17 13:28:04'),
(22, 1, 'STUDENT_DELETED', 'students', '18', NULL, '127.0.0.1', '2026-12-17 13:28:08'),
(23, 1, 'STUDENT_DELETED', 'students', '17', NULL, '127.0.0.1', '2026-12-17 13:28:12'),
(24, 1, 'STUDENT_DELETED', 'students', '16', NULL, '127.0.0.1', '2026-12-17 13:28:18'),
(25, 1, 'STUDENT_DELETED', 'students', '15', NULL, '127.0.0.1', '2026-12-17 13:28:21'),
(26, 1, 'STUDENT_DELETED', 'students', '14', NULL, '127.0.0.1', '2026-12-17 13:28:24'),
(27, 1, 'STUDENT_DELETED', 'students', '13', NULL, '127.0.0.1', '2026-12-17 13:28:29'),
(28, 1, 'STUDENT_DELETED', 'students', '12', NULL, '127.0.0.1', '2026-12-17 13:28:36'),
(29, 1, 'STUDENT_DELETED', 'students', '11', NULL, '127.0.0.1', '2026-12-17 13:28:42'),
(30, 1, 'STUDENT_DELETED', 'students', '10', NULL, '127.0.0.1', '2026-12-17 13:28:46'),
(31, 1, 'STUDENT_DELETED', 'students', '9', NULL, '127.0.0.1', '2026-12-17 13:28:49'),
(32, 1, 'STUDENT_DELETED', 'students', '8', NULL, '127.0.0.1', '2026-12-17 13:28:53'),
(33, 1, 'STUDENT_DELETED', 'students', '7', NULL, '127.0.0.1', '2026-12-17 13:28:56'),
(34, 1, 'STUDENT_DELETED', 'students', '6', NULL, '127.0.0.1', '2026-12-17 13:29:02'),
(35, 1, 'STUDENT_DELETED', 'students', '5', NULL, '127.0.0.1', '2026-12-17 13:29:05'),
(36, 1, 'STUDENT_DELETED', 'students', '4', NULL, '127.0.0.1', '2026-12-17 13:29:08'),
(37, 1, 'STUDENT_DELETED', 'students', '3', NULL, '127.0.0.1', '2026-12-17 13:29:11'),
(38, 1, 'STUDENT_DELETED', 'students', '2', NULL, '127.0.0.1', '2026-12-17 13:29:14'),
(39, 1, 'STUDENT_DELETED', 'students', '1', NULL, '127.0.0.1', '2026-12-17 13:29:17'),
(40, 1, 'STUDENT_ADMITTED', 'students', '32', '{"admissionNo": "ADM2026167", "email": "jnjani17@gmail.com"}', '127.0.0.1', '2026-12-17 13:31:06'),
(41, 1, 'STUDENT_ADMITTED', 'students', '33', '{"admissionNo": "ADM2026474", "email": "ameeshah@gmail.com"}', '127.0.0.1', '2026-12-17 13:33:29'),
(42, 1, 'STUDENT_ADMITTED', 'students', '34', '{"admissionNo": "ADM2026954", "email": "dhruviprajapati@gmail.com"}', '127.0.0.1', '2026-12-17 13:35:03'),
(43, 1, 'STUDENT_ADMITTED', 'students', '35', '{"admissionNo": "ADM2026724", "email": "navya@gmail.com"}', '127.0.0.1', '2026-12-17 13:36:41'),
(44, NULL, 'ATTENDANCE_BULK_MARKED', 'attendance', 'section:7', '{"date": "2026-12-17", "count": 2}', '127.0.0.1', '2026-12-17 14:36:29'),
(45, NULL, 'ATTENDANCE_BULK_MARKED', 'attendance', 'section:8', '{"date": "2026-12-17", "count": 3}', '127.0.0.1', '2026-12-17 14:36:47'),
(46, NULL, 'LOGIN_FAILED', 'auth', 'student1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-17 14:39:16'),
(47, NULL, 'LOGIN_FAILED', 'auth', 'student1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-17 14:39:24'),
(48, NULL, 'MARKS_UPDATED', 'marks', 'exam:1:es:1', '{"examId": 1, "sectionId": 1, "subjectId": 1, "count": 0}', '127.0.0.1', '2026-12-17 14:48:08'),
(49, 1, 'ANNOUNCEMENT_DELETED', 'announcements', '1', NULL, '127.0.0.1', '2026-12-17 15:38:01'),
(50, 1, 'ANNOUNCEMENT_DELETED', 'announcements', '2', NULL, '127.0.0.1', '2026-12-17 15:38:02'),
(51, 1, 'ANNOUNCEMENT_DELETED', 'announcements', '3', NULL, '127.0.0.1', '2026-12-17 15:38:04'),
(52, 1, 'ANNOUNCEMENT_DELETED', 'announcements', '4', NULL, '127.0.0.1', '2026-12-17 15:38:05'),
(53, 1, 'ANNOUNCEMENT_DELETED', 'announcements', '5', NULL, '127.0.0.1', '2026-12-17 15:38:06'),
(54, 1, 'ANNOUNCEMENT_CREATED', 'announcements', '6', '{"title": "winter party avilable", "targetType": "all"}', '127.0.0.1', '2026-12-17 15:38:50'),
(55, 1, 'ANNOUNCEMENT_DELETED', 'announcements', '6', NULL, '127.0.0.1', '2026-12-17 15:39:02'),
(56, 1, 'TEACHER_DELETED', 'teachers', '8', NULL, '127.0.0.1', '2026-12-17 15:40:31'),
(57, 1, 'TEACHER_DELETED', 'teachers', '7', NULL, '127.0.0.1', '2026-12-17 15:40:34'),
(58, 1, 'TEACHER_DELETED', 'teachers', '6', NULL, '127.0.0.1', '2026-12-17 15:40:37'),
(59, 1, 'TEACHER_DELETED', 'teachers', '5', NULL, '127.0.0.1', '2026-12-17 15:40:40'),
(60, 1, 'TEACHER_DELETED', 'teachers', '4', NULL, '127.0.0.1', '2026-12-17 15:40:43'),
(61, 1, 'TEACHER_DELETED', 'teachers', '3', NULL, '127.0.0.1', '2026-12-17 15:40:46'),
(62, 1, 'TEACHER_DELETED', 'teachers', '2', NULL, '127.0.0.1', '2026-12-17 15:40:49'),
(63, 1, 'TEACHER_DELETED', 'teachers', '1', NULL, '127.0.0.1', '2026-12-17 15:40:52'),
(64, 1, 'TEACHER_CREATED', 'teachers', '9', '{"employeeCode": "Teacher2101", "email": "drcd@gmail.com"}', '127.0.0.1', '2026-12-17 15:43:58'),
(65, 1, 'TEACHER_CREATED', 'teachers', '10', '{"employeeCode": "Teacher2102", "email": "drag@gmail.com"}', '127.0.0.1', '2026-12-17 15:46:31'),
(66, 1, 'TEACHER_CREATED', 'teachers', '11', '{"employeeCode": "Teacher2103", "email": "drsp@gmail.com"}', '127.0.0.1', '2026-12-17 15:48:30'),
(67, 1, 'TEACHER_CREATED', 'teachers', '12', '{"employeeCode": "Teacher2104", "email": "drvc@gmail.com"}', '127.0.0.1', '2026-12-17 15:52:25'),
(68, 1, 'TEACHER_CREATED', 'teachers', '13', '{"employeeCode": "Teacher2105", "email": "priyanshi@mail.com"}', '127.0.0.1', '2026-12-17 15:53:29'),
(69, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '161', '{"classId": 1, "sectionId": 1, "subjectId": 1, "teacherId": 13, "dayOfWeek": "Monday", "periodNumber": 1, "startTime": "09:00", "endTime": "09:55"}', '127.0.0.1', '2026-12-17 15:55:25'),
(70, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '162', '{"classId": 1, "sectionId": 2, "subjectId": 2, "teacherId": 13, "dayOfWeek": "Monday", "periodNumber": 2, "startTime": "09:00", "endTime": "09:55"}', '127.0.0.1', '2026-12-17 15:56:28'),
(71, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '163', '{"classId": 1, "sectionId": 1, "subjectId": 2, "teacherId": 13, "dayOfWeek": "Tuesday", "periodNumber": 1, "startTime": "09:00", "endTime": "09:55"}', '127.0.0.1', '2026-12-17 15:57:08'),
(72, 1, 'TIMETABLE_SLOT_DELETED', 'timetable', '163', NULL, '127.0.0.1', '2026-12-17 15:58:10'),
(73, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '164', '{"classId": 1, "sectionId": 1, "subjectId": 4, "teacherId": 12, "dayOfWeek": "Tuesday", "periodNumber": 1, "startTime": "09:00", "endTime": "09:55"}', '127.0.0.1', '2026-12-17 15:59:01'),
(74, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '165', '{"classId": 1, "sectionId": 1, "subjectId": 2, "teacherId": 10, "dayOfWeek": "Wednesday", "periodNumber": 1, "startTime": "09:00", "endTime": "09:55"}', '127.0.0.1', '2026-12-17 15:59:43'),
(75, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '166', '{"classId": 1, "sectionId": 1, "subjectId": 3, "teacherId": 11, "dayOfWeek": "Thursday", "periodNumber": 1, "startTime": "09:00", "endTime": "09:55"}', '127.0.0.1', '2026-12-17 16:00:27'),
(76, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '167', '{"classId": 1, "sectionId": 1, "subjectId": 5, "teacherId": 13, "dayOfWeek": "Friday", "periodNumber": 1, "startTime": "09:00", "endTime": "09:55"}', '127.0.0.1', '2026-12-17 16:01:00'),
(77, 1, 'USER_DELETED', 'users', '40', '{"email": "parent1@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:02'),
(78, 1, 'USER_DELETED', 'users', '41', '{"email": "parent2@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:19'),
(79, 1, 'USER_DELETED', 'users', '42', '{"email": "parent3@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:26'),
(80, 1, 'USER_DELETED', 'users', '43', '{"email": "parent4@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:29'),
(81, 1, 'USER_DELETED', 'users', '44', '{"email": "parent5@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:32'),
(82, 1, 'USER_DELETED', 'users', '45', '{"email": "parent6@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:35'),
(83, 1, 'USER_DELETED', 'users', '46', '{"email": "parent7@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:38'),
(84, 1, 'USER_DELETED', 'users', '47', '{"email": "parent8@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:42'),
(85, 1, 'USER_DELETED', 'users', '48', '{"email": "parent9@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:44'),
(86, 1, 'USER_DELETED', 'users', '49', '{"email": "parent10@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:48'),
(87, 1, 'USER_DELETED', 'users', '50', '{"email": "parent11@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:52'),
(88, 1, 'USER_DELETED', 'users', '51', '{"email": "parent12@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:56'),
(89, 1, 'USER_DELETED', 'users', '52', '{"email": "parent13@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:02:59'),
(90, 1, 'USER_DELETED', 'users', '53', '{"email": "parent14@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:03:08'),
(91, 1, 'USER_DELETED', 'users', '54', '{"email": "parent15@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:03:13'),
(92, 1, 'USER_DELETED', 'users', '55', '{"email": "parent16@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:03:16'),
(93, 1, 'USER_DELETED', 'users', '56', '{"email": "parent17@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:03:21'),
(94, 1, 'USER_DELETED', 'users', '57', '{"email": "parent18@edutrack.edu", "role": "parent"}', '127.0.0.1', '2026-12-17 16:03:25'),
(95, NULL, 'LOGIN_FAILED', 'auth', 'student1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-17 16:03:47'),
(96, NULL, 'LOGIN_FAILED', 'auth', 'parent1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-17 16:03:52'),
(97, NULL, 'LOGIN_FAILED', 'auth', 'parent1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-17 16:03:53'),
(98, NULL, 'LOGIN_FAILED', 'auth', 'parent1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-17 16:03:56'),
(99, NULL, 'LOGIN_FAILED', 'auth', 'teacher1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-17 16:04:06'),
(100, NULL, 'LOGIN_FAILED', 'auth', 'student1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-17 16:11:48'),
(101, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '168', '{"classId": 1, "sectionId": 2, "subjectId": 1, "teacherId": 12, "dayOfWeek": "Monday", "periodNumber": 1, "startTime": "10:00", "endTime": "10:55"}', '127.0.0.1', '2026-12-17 16:18:30'),
(102, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '169', '{"classId": 1, "sectionId": 2, "subjectId": 3, "teacherId": 11, "dayOfWeek": "Tuesday", "periodNumber": 1, "startTime": "10:00", "endTime": "10:55"}', '127.0.0.1', '2026-12-17 16:20:25'),
(103, 1, 'PARENT_CREATED', 'guardians', '27', '{"email": "probe.parent@edutrack.edu"}', '127.0.0.1', '2026-12-18 08:14:27'),
(104, 1, 'PARENT_DELETED', 'guardians', '27', NULL, '127.0.0.1', '2026-12-18 08:14:49'),
(105, 1, 'PARENT_CREATED', 'guardians', '28', '{"email": "probe.parent@edutrack.edu"}', '127.0.0.1', '2026-12-18 08:14:49'),
(106, 1, 'PARENT_UPDATED', 'guardians', '28', '{"email": "probe.parent@edutrack.edu"}', '127.0.0.1', '2026-12-18 08:14:49'),
(107, 1, 'PARENT_DELETED', 'guardians', '28', NULL, '127.0.0.1', '2026-12-18 08:14:49'),
(108, 1, 'EXAM_CREATED', 'exams', '2', '{"name": "Probe Exam"}', '127.0.0.1', '2026-12-18 08:15:08'),
(109, 1, 'EXAM_UPDATED', 'exams', '2', '{"name": "Probe Exam Updated"}', '127.0.0.1', '2026-12-18 08:15:08'),
(110, 1, 'EXAM_SUBJECT_ADDED', 'exam_subjects', '2:4:1', '{"classId": 4, "subjectId": 1, "examDate": "2026-12-02", "maxMarks": 100, "passMarks": 40}', '127.0.0.1', '2026-12-18 08:15:08'),
(111, 1, 'MARKS_UPDATED', 'marks', 'exam:2:es:17', '{"examId": 2, "sectionId": 8, "subjectId": 1, "count": 1}', '127.0.0.1', '2026-12-18 08:15:08'),
(112, 1, 'MARK_UPDATED', 'marks', '121', '{"marksObtained": 92.0}', '127.0.0.1', '2026-12-18 08:15:08'),
(113, 1, 'MARK_DELETED', 'marks', '121', NULL, '127.0.0.1', '2026-12-18 08:15:08'),
(114, 1, 'EXAM_DELETED', 'exams', '2', NULL, '127.0.0.1', '2026-12-18 08:15:08'),
(115, 1, 'MARKS_UPDATED', 'marks', 'exam:1:es:16', '{"examId": 1, "sectionId": 7, "subjectId": 6, "count": 2}', '127.0.0.1', '2026-12-18 08:19:12'),
(116, 1, 'MARKS_UPDATED', 'marks', 'exam:1:es:16', '{"examId": 1, "sectionId": 8, "subjectId": 6, "count": 3}', '127.0.0.1', '2026-12-18 08:20:52'),
(117, 1, 'ATTENDANCE_RECORD_UPDATED', 'attendance', '601', '{"status": "excused"}', '127.0.0.1', '2026-12-18 08:23:47'),
(118, 1, 'ATTENDANCE_RECORD_UPDATED', 'attendance', '601', '{"status": "present"}', '127.0.0.1', '2026-12-18 08:23:47'),
(119, 1, 'ATTENDANCE_UPDATED', 'attendance', 'student:34', '{"date": "2026-12-18", "status": "present"}', '127.0.0.1', '2026-12-18 08:25:03'),
(120, NULL, 'LOGIN_FAILED', 'auth', 'teacher1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-18 08:26:47'),
(121, NULL, 'LOGIN_FAILED', 'auth', 'teacher1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-18 08:26:52'),
(122, NULL, 'LOGIN_FAILED', 'auth', 'teacher1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-18 08:26:55'),
(123, NULL, 'LOGIN_FAILED', 'auth', 'teacher1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-18 08:27:02'),
(124, NULL, 'LOGIN_FAILED', 'auth', 'teacher1@edutrack.edu', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-18 08:27:04'),
(125, 1, 'SUBJECT_UPDATED', 'subjects', '1', NULL, '127.0.0.1', '2026-12-18 08:36:57'),
(126, 1, 'SUBJECT_UPDATED', 'subjects', '2', NULL, '127.0.0.1', '2026-12-18 08:38:05'),
(127, 1, 'SUBJECT_UPDATED', 'subjects', '3', NULL, '127.0.0.1', '2026-12-18 08:39:09'),
(128, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 13, "classId": 1, "sectionId": 1, "subjectId": 1}', '127.0.0.1', '2026-12-18 08:39:43'),
(129, 1, 'TEACHER_ASSIGNMENT_UPDATED', 'teacher_assignments', '33', '{"teacherId": 13, "classId": 1, "sectionId": 1, "subjectId": 2}', '127.0.0.1', '2026-12-18 08:39:43'),
(130, 1, 'TEACHER_ASSIGNMENT_REMOVED', 'teacher_assignments', '33', NULL, '127.0.0.1', '2026-12-18 08:39:43'),
(131, 1, 'SUBJECT_DELETED', 'subjects', '6', NULL, '127.0.0.1', '2026-12-18 08:41:43'),
(132, 1, 'SUBJECT_UPDATED', 'subjects', '5', NULL, '127.0.0.1', '2026-12-18 08:41:52'),
(133, 1, 'SUBJECT_UPDATED', 'subjects', '4', NULL, '127.0.0.1', '2026-12-18 08:42:18'),
(134, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 13, "classId": 4, "sectionId": 7, "subjectId": 5}', '127.0.0.1', '2026-12-18 08:42:44'),
(135, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 12, "classId": 1, "sectionId": 1, "subjectId": 4}', '127.0.0.1', '2026-12-18 08:43:11'),
(136, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 11, "classId": 1, "sectionId": 1, "subjectId": 3}', '127.0.0.1', '2026-12-18 08:43:24'),
(137, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 10, "classId": 1, "sectionId": 1, "subjectId": 2}', '127.0.0.1', '2026-12-18 08:43:35'),
(138, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 9, "classId": 1, "sectionId": 1, "subjectId": 1}', '127.0.0.1', '2026-12-18 08:43:43'),
(139, 75, 'MARKS_UPDATED', 'marks', 'exam:1:es:15', '{"examId": 1, "sectionId": 7, "subjectId": 5, "count": 2}', '127.0.0.1', '2026-12-18 08:45:03'),
(140, 75, 'ATTENDANCE_BULK_MARKED', 'attendance', 'section:7', '{"date": "2026-12-18", "count": 2}', '127.0.0.1', '2026-12-18 08:45:38'),
(141, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 13, "classId": 1, "sectionId": 1, "subjectId": 1}', '127.0.0.1', '2026-12-18 08:51:15'),
(142, 1, 'ASSIGNMENT_CREATED', 'assignments', '7', '{"title": "Probe HW"}', '127.0.0.1', '2026-12-18 08:51:15'),
(143, 1, 'ASSIGNMENT_UPDATED', 'assignments', '7', '{"title": "Probe HW Edited"}', '127.0.0.1', '2026-12-18 08:51:15'),
(144, 1, 'ASSIGNMENT_DELETED', 'assignments', '7', NULL, '127.0.0.1', '2026-12-18 08:51:15'),
(145, 1, 'TEACHER_ASSIGNMENT_REMOVED', 'teacher_assignments', '38', NULL, '127.0.0.1', '2026-12-18 08:51:15'),
(146, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 13, "classId": 4, "sectionId": 8, "subjectId": 1}', '127.0.0.1', '2026-12-18 08:52:01'),
(147, 1, 'ASSIGNMENT_CREATED', 'assignments', '8', '{"title": "Probe HW"}', '127.0.0.1', '2026-12-18 08:52:01'),
(148, 1, 'ASSIGNMENT_UPDATED', 'assignments', '8', '{"title": "Probe HW Edited"}', '127.0.0.1', '2026-12-18 08:52:01'),
(149, 1, 'ASSIGNMENT_GRADED', 'assignment_submissions', '8:35', '{"marksObtained": 22.0}', '127.0.0.1', '2026-12-18 08:52:01'),
(150, 1, 'ASSIGNMENT_DELETED', 'assignments', '8', NULL, '127.0.0.1', '2026-12-18 08:52:01'),
(151, 1, 'TEACHER_ASSIGNMENT_REMOVED', 'teacher_assignments', '40', NULL, '127.0.0.1', '2026-12-18 08:52:01'),
(152, 75, 'ASSIGNMENT_CREATED', 'assignments', '9', '{"title": "Containerizing a Web Application with Docker"}', '127.0.0.1', '2026-12-18 08:54:57'),
(153, NULL, 'LOGIN_FAILED', 'auth', 'dhruviprajapati@mail.com', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-18 08:55:44'),
(154, NULL, 'LOGIN_FAILED', 'auth', 'dhruviprajapati561@mail.com', '{"reason": "Email not found"}', '127.0.0.1', '2026-12-18 08:55:56'),
(155, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 9, "classId": 4, "sectionId": 8, "subjectId": 1}', '127.0.0.1', '2026-12-18 09:00:16'),
(156, 1, 'ASSIGNMENT_CREATED', 'assignments', '10', '{"title": "Upload Probe"}', '127.0.0.1', '2026-12-18 09:00:16'),
(157, 60, 'ASSIGNMENT_SUBMITTED', 'assignment_submissions', '10:31', '{"status": "on_time", "file": "homework.pdf"}', '127.0.0.1', '2026-12-18 09:00:16'),
(158, 1, 'TIMETABLE_SLOT_DELETED', 'timetable', '167', NULL, '127.0.0.1', '2026-12-18 09:00:30'),
(159, 1, 'TIMETABLE_SLOT_DELETED', 'timetable', '166', NULL, '127.0.0.1', '2026-12-18 09:00:32'),
(160, 1, 'TIMETABLE_SLOT_DELETED', 'timetable', '165', NULL, '127.0.0.1', '2026-12-18 09:00:34'),
(161, 1, 'TIMETABLE_SLOT_DELETED', 'timetable', '164', NULL, '127.0.0.1', '2026-12-18 09:00:35'),
(162, 1, 'TIMETABLE_SLOT_DELETED', 'timetable', '161', NULL, '127.0.0.1', '2026-12-18 09:00:37'),
(163, 1, 'TIMETABLE_SLOT_DELETED', 'timetable', '168', NULL, '127.0.0.1', '2026-12-18 09:00:43'),
(164, 1, 'TIMETABLE_SLOT_DELETED', 'timetable', '169', NULL, '127.0.0.1', '2026-12-18 09:00:45'),
(165, 1, 'TIMETABLE_SLOT_DELETED', 'timetable', '162', NULL, '127.0.0.1', '2026-12-18 09:00:47'),
(166, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '170', '{"classId": 4, "sectionId": 7, "subjectId": 5, "teacherId": 13, "dayOfWeek": "Monday", "periodNumber": 1, "startTime": "09:00", "endTime": "09:55"}', '127.0.0.1', '2026-12-18 09:01:12'),
(167, 1, 'TIMETABLE_SLOT_CREATED', 'timetable', '171', '{"classId": 4, "sectionId": 7, "subjectId": 1, "teacherId": 9, "dayOfWeek": "Monday", "periodNumber": 2, "startTime": "10:00", "endTime": "10:55"}', '127.0.0.1', '2026-12-18 09:01:46'),
(168, 67, 'ASSIGNMENT_SUBMITTED', 'assignment_submissions', '9:34', '{"status": "late", "file": "infosys being php.pdf"}', '127.0.0.1', '2026-12-18 09:04:59'),
(169, 75, 'ASSIGNMENT_GRADED', 'assignment_submissions', '8', '{"marksObtained": 20.0}', '127.0.0.1', '2026-12-18 09:06:02'),
(170, 75, 'ASSIGNMENT_GRADED', 'assignment_submissions', '8', '{"marksObtained": 20.0}', '127.0.0.1', '2026-12-18 09:06:05'),
(171, 75, 'ASSIGNMENT_GRADED', 'assignment_submissions', '8', '{"marksObtained": 20.0}', '127.0.0.1', '2026-12-18 09:07:21'),
(172, 1, 'TEACHER_ASSIGNED', 'teacher_assignments', NULL, '{"teacherId": 9, "classId": 4, "sectionId": 7, "subjectId": 1}', '127.0.0.1', '2026-12-18 09:12:00'),
(173, 1, 'ASSIGNMENT_CREATED', 'assignments', '11', '{"title": "Status Probe"}', '127.0.0.1', '2026-12-18 09:12:00'),
(174, 1, 'ASSIGNMENT_GRADED', 'assignment_submissions', 'assignment:11', '{"count": 2}', '127.0.0.1', '2026-12-18 09:12:00'),
(175, 1, 'ASSIGNMENT_GRADED', 'assignment_submissions', '9', '{"marksObtained": 19.0, "submissionStatus": "on_time"}', '127.0.0.1', '2026-12-18 09:12:00'),
(176, 75, 'ASSIGNMENT_GRADED', 'assignment_submissions', '8', '{"marksObtained": 20.0, "submissionStatus": "on_time"}', '127.0.0.1', '2026-12-18 09:12:41'),
(177, 75, 'ASSIGNMENT_GRADED', 'assignment_submissions', '8', '{"marksObtained": 20.0, "submissionStatus": "on_time"}', '127.0.0.1', '2026-12-18 09:13:22'),
(178, 75, 'ASSIGNMENT_DELETED', 'assignments', '9', NULL, '127.0.0.1', '2026-12-18 09:13:35');
