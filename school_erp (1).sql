-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 08, 2026 at 06:04 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `school_erp`
--

-- --------------------------------------------------------

--
-- Table structure for table `announcements`
--

CREATE TABLE `announcements` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `category` varchar(100) NOT NULL,
  `priority` enum('low','medium','high') DEFAULT 'medium',
  `date` date NOT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `announcements`
--

INSERT INTO `announcements` (`id`, `title`, `description`, `category`, `priority`, `date`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Annual Sports Day - January 25, 2026', 'All students are requested to participate in the annual sports day event.', 'Event', 'high', '2026-01-05', NULL, '2026-01-19 07:32:23', '2026-01-19 07:32:23'),
(2, 'Parent-Teacher Meeting - January 20, 2026', 'Parents are invited for a discussion on student progress.', 'Meeting', 'medium', '2026-01-03', NULL, '2026-01-19 07:32:23', '2026-01-19 07:32:23'),
(3, 'Library Closed for Maintenance', 'The library will be closed on January 15 for annual maintenance.', 'Notice', 'low', '2026-01-02', NULL, '2026-01-19 07:32:23', '2026-01-19 07:32:23');

-- --------------------------------------------------------

--
-- Table structure for table `batches`
--

CREATE TABLE `batches` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `class` varchar(10) NOT NULL,
  `section` varchar(10) NOT NULL,
  `class_teacher_id` int(11) DEFAULT NULL,
  `capacity` int(11) DEFAULT 40,
  `enrolled` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `classes`
--

CREATE TABLE `classes` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `class_number` int(11) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `classes`
--

INSERT INTO `classes` (`id`, `name`, `class_number`, `description`, `created_at`, `updated_at`) VALUES
(2, 'Class II', 2, 'Second Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(3, 'Class III', 3, 'Third Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(4, 'Class IV', 4, 'Fourth Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(5, 'Class V', 5, 'Fifth Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(6, 'Class VI', 6, 'Sixth Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(7, 'Class VII', 7, 'Seventh Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(8, 'Class VIII', 8, 'Eighth Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(9, 'Class IX', 9, 'Ninth Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(10, 'Class X', 10, 'Tenth Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(11, 'Class XI', 11, 'Eleventh Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(12, 'Class XII', 12, 'Twelfth Standard', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(62, 'Class I', 1, NULL, '2026-01-20 18:42:26', '2026-01-20 18:42:26');

-- --------------------------------------------------------

--
-- Table structure for table `fee_admission`
--

CREATE TABLE `fee_admission` (
  `id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `fee_admission`
--

INSERT INTO `fee_admission` (`id`, `amount`, `created_at`, `updated_at`) VALUES
(1, 25000.00, '2026-02-07 14:25:52', '2026-02-07 14:31:43');

-- --------------------------------------------------------

--
-- Table structure for table `fee_records`
--

CREATE TABLE `fee_records` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `student_name` varchar(255) DEFAULT NULL,
  `class_name` varchar(50) DEFAULT NULL,
  `fee_type` varchar(50) DEFAULT 'Annual Fee',
  `total_amount` decimal(10,2) NOT NULL,
  `paid_amount` decimal(10,2) DEFAULT 0.00,
  `pending_amount` decimal(10,2) NOT NULL,
  `payment_method` enum('offline','online') DEFAULT 'offline',
  `transaction_id` varchar(100) DEFAULT NULL,
  `payment_date` datetime DEFAULT NULL,
  `last_payment_date` datetime DEFAULT NULL,
  `status` enum('pending','paid') DEFAULT 'pending',
  `received_by` int(11) DEFAULT NULL,
  `academic_year` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `fee_records`
--

INSERT INTO `fee_records` (`id`, `student_id`, `student_name`, `class_name`, `fee_type`, `total_amount`, `paid_amount`, `pending_amount`, `payment_method`, `transaction_id`, `payment_date`, `last_payment_date`, `status`, `received_by`, `academic_year`, `created_at`, `updated_at`) VALUES
(147, 120, 'Niladri Sekhar Maji', '8', 'Admission Fee', 25000.00, 25000.00, 0.00, 'online', 'bgfcgfc', '2026-02-07 00:00:00', '2026-02-07 00:00:00', 'paid', 27, '2026-2027', '2026-02-07 17:56:39', '2026-02-07 17:56:39'),
(148, 120, 'Niladri Sekhar Maji', '8', 'Annual Fee', 38600.00, 1201.00, 37399.00, 'online', '23465vg', '2026-02-07 00:00:00', '2026-02-07 00:00:00', 'pending', 27, '2026-2027', '2026-02-07 17:56:39', '2026-02-07 17:56:39'),
(149, 120, 'Niladri Sekhar Maji', '8', 'Annual Fee', 0.00, 3.00, 0.00, 'offline', NULL, '2026-02-07 23:29:28', NULL, 'paid', 131, '2026-2027', '2026-02-07 17:59:28', '2026-02-07 17:59:28'),
(150, 120, 'Niladri Sekhar Maji', '8', 'Annual Fee', 0.00, 10.00, 0.00, 'offline', '', '2026-02-07 00:00:00', NULL, 'paid', 131, '2026-2027', '2026-02-07 17:59:28', '2026-02-07 17:59:57');

-- --------------------------------------------------------

--
-- Table structure for table `fee_structures`
--

CREATE TABLE `fee_structures` (
  `id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `tuition_fee` decimal(10,2) DEFAULT 0.00,
  `library_fee` decimal(10,2) DEFAULT 0.00,
  `sports_fee` decimal(10,2) DEFAULT 0.00,
  `lab_fee` decimal(10,2) DEFAULT 0.00,
  `exam_fee` decimal(10,2) DEFAULT 0.00,
  `transport_fee` decimal(10,2) DEFAULT 0.00,
  `hostel_fee` decimal(10,2) DEFAULT 0.00,
  `misc_fee` decimal(10,2) DEFAULT 0.00,
  `total_fee` decimal(10,2) DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `fee_structures`
--

INSERT INTO `fee_structures` (`id`, `class_id`, `tuition_fee`, `library_fee`, `sports_fee`, `lab_fee`, `exam_fee`, `transport_fee`, `hostel_fee`, `misc_fee`, `total_fee`, `created_at`, `updated_at`) VALUES
(1, 62, 14000.00, 1000.00, 500.00, 0.00, 1500.00, 3000.00, 0.00, 0.00, 20000.00, '2026-01-20 21:07:19', '2026-01-28 17:31:26'),
(2, 2, 17000.00, 1000.00, 500.00, 0.00, 1500.00, 3000.00, 0.00, 500.00, 23500.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19'),
(3, 3, 18000.00, 1000.00, 500.00, 800.00, 1500.00, 3000.00, 0.00, 500.00, 25300.00, '2026-01-20 21:07:19', '2026-02-04 11:57:19'),
(4, 4, 19000.00, 1000.00, 500.00, 900.00, 1500.00, 3000.00, 0.00, 500.00, 26400.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19'),
(5, 5, 20000.00, 1000.00, 500.00, 1000.00, 1500.00, 3000.00, 0.00, 500.00, 27500.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19'),
(6, 6, 26000.00, 1500.00, 800.00, 1100.00, 2500.00, 4000.00, 0.00, 500.00, 36400.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19'),
(7, 7, 27000.00, 1500.00, 800.00, 1200.00, 2500.00, 4000.00, 0.00, 500.00, 37500.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19'),
(8, 8, 28000.00, 1500.00, 800.00, 1300.00, 2500.00, 4000.00, 0.00, 500.00, 38600.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19'),
(9, 9, 34000.00, 1500.00, 800.00, 2000.00, 2500.00, 4000.00, 0.00, 1000.00, 45800.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19'),
(10, 10, 35000.00, 1500.00, 800.00, 2000.00, 2500.00, 4000.00, 0.00, 1000.00, 46800.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19'),
(11, 11, 41000.00, 2000.00, 1000.00, 2000.00, 3500.00, 4000.00, 0.00, 1000.00, 54500.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19'),
(12, 12, 42000.00, 2000.00, 1000.00, 2000.00, 3500.00, 4000.00, 0.00, 1000.00, 55500.00, '2026-01-20 21:07:19', '2026-01-20 21:07:19');

-- --------------------------------------------------------

--
-- Table structure for table `grievances`
--

CREATE TABLE `grievances` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `status` enum('pending','in_progress','resolved') DEFAULT 'pending',
  `priority` enum('low','medium','high') DEFAULT 'medium',
  `submitted_date` date NOT NULL,
  `resolved_date` date DEFAULT NULL,
  `assigned_to` varchar(255) DEFAULT NULL,
  `resolution` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `library_books`
--

CREATE TABLE `library_books` (
  `id` int(11) NOT NULL,
  `isbn` varchar(20) NOT NULL,
  `title` varchar(255) NOT NULL,
  `author` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL,
  `publisher` varchar(100) DEFAULT NULL,
  `year` int(11) DEFAULT NULL,
  `total_copies` int(11) NOT NULL DEFAULT 1,
  `available_copies` int(11) NOT NULL DEFAULT 1,
  `shelf_location` varchar(20) DEFAULT NULL,
  `cover_image` varchar(500) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `library_books`
--

INSERT INTO `library_books` (`id`, `isbn`, `title`, `author`, `category`, `publisher`, `year`, `total_copies`, `available_copies`, `shelf_location`, `cover_image`, `description`, `created_at`, `updated_at`) VALUES
(1, '985-985-4478-458', 'abc', 'abc', 'Science', 'dgf', 1999, 38, 38, 'a-5', NULL, NULL, '2026-01-31 05:55:04', '2026-02-06 07:34:34');

-- --------------------------------------------------------

--
-- Table structure for table `library_issued_books`
--

CREATE TABLE `library_issued_books` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `book_id` int(11) NOT NULL,
  `issue_date` date NOT NULL,
  `due_date` date NOT NULL,
  `return_date` date DEFAULT NULL,
  `status` enum('issued','returned','overdue') DEFAULT 'issued',
  `fine_amount` decimal(10,2) DEFAULT 0.00,
  `remarks` text DEFAULT NULL,
  `issued_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `online_study_videos`
--

CREATE TABLE `online_study_videos` (
  `id` int(11) NOT NULL,
  `subject_id` int(11) DEFAULT NULL,
  `subject_name` varchar(255) DEFAULT NULL,
  `topic_name` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `video_url` varchar(500) DEFAULT NULL,
  `video_path` varchar(500) DEFAULT NULL,
  `uploaded_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `requisitions`
--

CREATE TABLE `requisitions` (
  `id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `item_name` varchar(255) NOT NULL,
  `quantity` int(11) NOT NULL,
  `estimated_cost` decimal(10,2) DEFAULT NULL,
  `purpose` text DEFAULT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `submitted_date` date NOT NULL,
  `approved_date` date DEFAULT NULL,
  `rejected_date` date DEFAULT NULL,
  `approved_by` int(11) DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sections`
--

CREATE TABLE `sections` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `code` varchar(10) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sections`
--

INSERT INTO `sections` (`id`, `name`, `code`, `description`, `created_at`, `updated_at`) VALUES
(1, 'Section A', 'A', 'Section A', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(2, 'Section B', 'B', 'Section B', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(3, 'Section C', 'C', 'Section C', '2026-01-20 04:57:08', '2026-01-20 04:57:08'),
(4, 'Section D', 'D', 'Section D', '2026-01-20 04:57:08', '2026-01-20 04:57:08');

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `student_name` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `roll_no` varchar(50) NOT NULL,
  `class` varchar(10) NOT NULL,
  `section` varchar(10) NOT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `father_name` varchar(255) DEFAULT NULL,
  `mother_name` varchar(255) DEFAULT NULL,
  `guardian_phone` varchar(20) DEFAULT NULL,
  `admission_date` date NOT NULL,
  `blood_group` varchar(10) DEFAULT NULL,
  `medical_conditions` text DEFAULT NULL,
  `previous_school` varchar(255) DEFAULT NULL,
  `previous_class` varchar(10) DEFAULT NULL,
  `batch_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`id`, `user_id`, `student_name`, `email`, `phone`, `roll_no`, `class`, `section`, `date_of_birth`, `gender`, `address`, `father_name`, `mother_name`, `guardian_phone`, `admission_date`, `blood_group`, `medical_conditions`, `previous_school`, `previous_class`, `batch_id`, `created_at`, `updated_at`) VALUES
(120, 263, 'Niladri Sekhar Maji', NULL, '9382472550', '1', '8', 'A', '2001-05-10', 'Male', 'gcsxf', 'Nihar Maji', 'Kakali Maji', '1234567890', '2026-02-07', 'B+', 'cetg', 'df', 'g', NULL, '2026-02-07 17:56:39', '2026-02-07 17:56:39');

-- --------------------------------------------------------

--
-- Table structure for table `students_attendance`
--

CREATE TABLE `students_attendance` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `subject` varchar(100) NOT NULL,
  `status` enum('present','absent') NOT NULL DEFAULT 'present',
  `marked_by` int(11) DEFAULT NULL COMMENT 'teacher_id who marked attendance',
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_applications`
--

CREATE TABLE `student_applications` (
  `id` int(11) NOT NULL,
  `application_no` varchar(50) NOT NULL,
  `student_name` varchar(255) NOT NULL,
  `date_of_birth` date NOT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `class` varchar(10) NOT NULL,
  `section` varchar(10) DEFAULT NULL,
  `father_name` varchar(255) NOT NULL,
  `mother_name` varchar(255) NOT NULL,
  `parent_phone` varchar(20) DEFAULT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(255) NOT NULL,
  `address` text NOT NULL,
  `previous_school` varchar(255) DEFAULT NULL,
  `previous_class` varchar(10) DEFAULT NULL,
  `blood_group` varchar(10) DEFAULT NULL,
  `medical_conditions` text DEFAULT NULL,
  `status` enum('pending','admitted','rejected') DEFAULT 'pending',
  `applied_date` date NOT NULL,
  `admitted_date` date DEFAULT NULL,
  `rejected_date` date DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `processed_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `student_applications`
--

INSERT INTO `student_applications` (`id`, `application_no`, `student_name`, `date_of_birth`, `gender`, `class`, `section`, `father_name`, `mother_name`, `parent_phone`, `phone`, `email`, `address`, `previous_school`, `previous_class`, `blood_group`, `medical_conditions`, `status`, `applied_date`, `admitted_date`, `rejected_date`, `rejection_reason`, `processed_by`, `created_at`, `updated_at`) VALUES
(89, 'APP2026001', 'Niladri Sekhar Maji', '2001-05-10', 'Male', '8', 'A', 'Nihar Maji', 'Kakali Maji', '1234567890', '9382472550', '', 'gcsxf', 'df', 'g', 'B+', 'cetg', 'admitted', '2026-02-07', '2026-02-07', NULL, NULL, 27, '2026-02-07 17:54:28', '2026-02-07 17:56:39');

-- --------------------------------------------------------

--
-- Stand-in structure for view `student_full_details`
-- (See below for the actual view)
--
CREATE TABLE `student_full_details` (
`id` int(11)
,`roll_no` varchar(50)
,`name` varchar(255)
,`email` varchar(255)
,`phone` varchar(20)
,`class` varchar(10)
,`section` varchar(10)
,`date_of_birth` date
,`address` text
,`father_name` varchar(255)
,`mother_name` varchar(255)
,`guardian_phone` varchar(20)
,`admission_date` date
,`blood_group` varchar(10)
,`batch_name` varchar(50)
,`status` enum('active','inactive','suspended')
);

-- --------------------------------------------------------

--
-- Table structure for table `student_grievances`
--

CREATE TABLE `student_grievances` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `priority` varchar(50) DEFAULT 'Medium',
  `status` varchar(50) DEFAULT 'Pending',
  `submitted_date` date DEFAULT NULL,
  `assigned_to` varchar(255) DEFAULT NULL,
  `resolution` text DEFAULT NULL,
  `resolved_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_requisition`
--

CREATE TABLE `student_requisition` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `student_name` varchar(255) DEFAULT NULL,
  `class` varchar(50) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `quantity` int(11) DEFAULT 1,
  `urgency` varchar(50) DEFAULT 'Normal',
  `status` varchar(50) DEFAULT 'Pending',
  `submitted_date` date DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `approved_date` date DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `subjects`
--

CREATE TABLE `subjects` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `subjects`
--

INSERT INTO `subjects` (`id`, `name`, `code`, `description`, `created_at`, `updated_at`) VALUES
(1, 'Mathematics', 'MATH', 'Mathematics', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(2, 'English', 'ENG', 'English Language', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(3, 'Hindi', 'HIN', 'Hindi Language', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(4, 'Science', 'SCI', 'General Science', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(6, 'Physics', 'PHY', 'Physics', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(7, 'Chemistry', 'CHEM', 'Chemistry', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(8, 'Biology', 'BIO', 'Biology', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(9, 'Computer Science', 'CS', 'Computer Science', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(10, 'History', 'HIST', 'History', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(11, 'Geography', 'GEO', 'Geography', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(12, 'Economics', 'ECO', 'Economics', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(13, 'Physical Education', 'PE', 'Physical Education', '2026-01-20 05:02:58', '2026-01-20 05:02:58'),
(14, 'Arts', 'ART', 'Arts and Crafts', '2026-01-20 05:02:58', '2026-01-20 05:02:58');

-- --------------------------------------------------------

--
-- Table structure for table `teachers`
--

CREATE TABLE `teachers` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `employee_id` varchar(50) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `subject` varchar(255) NOT NULL,
  `qualification` varchar(255) DEFAULT NULL,
  `experience` varchar(50) DEFAULT NULL,
  `joining_date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `address` text DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `emergency_contact` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `teachers`
--

INSERT INTO `teachers` (`id`, `user_id`, `employee_id`, `name`, `email`, `phone`, `subject`, `qualification`, `experience`, `joining_date`, `created_at`, `updated_at`, `address`, `date_of_birth`, `gender`, `emergency_contact`) VALUES
(57, 250, 'TCH2026250', 'nilu maji', 'nil@gmail.com', '9966332211', 'asfd', 'safd', '5', '2026-02-06', '2026-02-06 09:20:07', '2026-02-06 11:35:38', 'gfdhipouy', '2026-01-10', 'Male', '14563'),
(58, 256, 'TCH2026256', 'Kartick da', 'kartik@gmail.com', '9876543210', 'Java', 'M tech', '7', '2026-02-10', '2026-02-07 10:09:26', '2026-02-07 10:09:26', 'EdukejbkHfusvjhsyjge', '2026-02-06', 'Other', '578678612344');

-- --------------------------------------------------------

--
-- Table structure for table `teachers_requisition`
--

CREATE TABLE `teachers_requisition` (
  `id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `teacher_name` varchar(255) DEFAULT NULL,
  `item` varchar(255) NOT NULL,
  `quantity` int(11) NOT NULL,
  `description` text NOT NULL,
  `urgency` varchar(50) DEFAULT 'Medium',
  `category` varchar(100) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Pending',
  `submitted_date` date DEFAULT NULL,
  `approved_date` date DEFAULT NULL,
  `rejected_date` date DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `teacher_classes`
--

CREATE TABLE `teacher_classes` (
  `id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `class` varchar(10) NOT NULL,
  `section` varchar(10) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Stand-in structure for view `teacher_full_details`
-- (See below for the actual view)
--
CREATE TABLE `teacher_full_details` (
`id` int(11)
,`employee_id` varchar(50)
,`name` varchar(255)
,`email` varchar(255)
,`phone` varchar(20)
,`subject` varchar(255)
,`qualification` varchar(255)
,`experience` varchar(50)
,`joining_date` date
,`status` enum('active','inactive','suspended')
);

-- --------------------------------------------------------

--
-- Table structure for table `teacher_grievance`
--

CREATE TABLE `teacher_grievance` (
  `id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `teacher_name` varchar(255) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `subject` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `priority` varchar(50) DEFAULT 'Medium',
  `status` varchar(50) DEFAULT 'Pending',
  `submitted_date` date DEFAULT NULL,
  `assigned_to` varchar(255) DEFAULT NULL,
  `resolution` text DEFAULT NULL,
  `resolved_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `timetable`
--

CREATE TABLE `timetable` (
  `id` int(11) NOT NULL,
  `class_number` int(11) NOT NULL,
  `section` varchar(10) NOT NULL,
  `day_of_week` enum('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday') NOT NULL,
  `time_slot_id` int(11) NOT NULL,
  `time_slot_name` varchar(100) DEFAULT NULL,
  `subject_id` int(11) DEFAULT NULL,
  `subject_name` varchar(255) DEFAULT NULL,
  `teacher_id` int(11) DEFAULT NULL,
  `teacher_name` varchar(255) DEFAULT NULL,
  `room_number` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `timetable`
--

INSERT INTO `timetable` (`id`, `class_number`, `section`, `day_of_week`, `time_slot_id`, `time_slot_name`, `subject_id`, `subject_name`, `teacher_id`, `teacher_name`, `room_number`, `created_at`, `updated_at`) VALUES
(42, 8, 'A', 'Monday', 1, '08:00:00 - 08:45:00', 13, 'Physical Education', 57, 'nil', '120', '2026-02-06 10:56:05', '2026-02-06 10:56:05'),
(43, 6, 'C', 'Tuesday', 1, '08:00:00 - 08:45:00', 3, 'Hindi', 57, 'nilu maji', '123', '2026-02-07 08:25:37', '2026-02-07 08:25:37'),
(44, 12, 'A', 'Wednesday', 2, '08:45:00 - 09:30:00', 11, 'Geography', 57, 'nilu maji', '45', '2026-02-07 08:59:37', '2026-02-07 08:59:37'),
(45, 10, 'A', 'Tuesday', 3, '09:30:00 - 10:15:00', 9, 'Computer Science', 58, 'Kartick da', '307', '2026-02-07 10:11:13', '2026-02-07 10:11:13');

-- --------------------------------------------------------

--
-- Stand-in structure for view `timetable_view`
-- (See below for the actual view)
--
CREATE TABLE `timetable_view` (
`id` int(11)
,`class_number` int(11)
,`section` varchar(10)
,`day_of_week` enum('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday')
,`slot_name` varchar(50)
,`start_time` time
,`end_time` time
,`is_break` tinyint(1)
,`subject_name` varchar(100)
,`subject_code` varchar(20)
,`employee_id` varchar(50)
,`teacher_name` varchar(255)
,`room_number` varchar(50)
,`created_at` timestamp
,`updated_at` timestamp
);

-- --------------------------------------------------------

--
-- Table structure for table `time_slots`
--

CREATE TABLE `time_slots` (
  `id` int(11) NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `slot_name` varchar(50) NOT NULL,
  `is_break` tinyint(1) DEFAULT 0,
  `display_order` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `time_slots`
--

INSERT INTO `time_slots` (`id`, `start_time`, `end_time`, `slot_name`, `is_break`, `display_order`, `created_at`, `updated_at`) VALUES
(1, '08:00:00', '08:45:00', '08:00 - 08:45', 0, 1, '2026-01-20 05:30:18', '2026-01-20 05:30:18'),
(2, '08:45:00', '09:30:00', '08:45 - 09:30', 0, 2, '2026-01-20 05:30:18', '2026-01-20 05:30:18'),
(3, '09:30:00', '10:15:00', '09:30 - 10:15', 0, 3, '2026-01-20 05:30:18', '2026-01-20 05:30:18'),
(4, '10:15:00', '10:45:00', '10:15 - 10:45', 1, 4, '2026-01-20 05:30:18', '2026-01-20 05:30:18'),
(5, '10:45:00', '11:30:00', '10:45 - 11:30', 0, 5, '2026-01-20 05:30:18', '2026-01-20 05:30:18'),
(6, '11:30:00', '12:15:00', '11:30 - 12:15', 0, 6, '2026-01-20 05:30:18', '2026-01-20 05:30:18'),
(7, '12:15:00', '13:00:00', '12:15 - 01:00', 0, 7, '2026-01-20 05:30:18', '2026-01-20 05:30:18');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('student','teacher','accountant','admin','admission','librarian') NOT NULL,
  `name` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `status` enum('active','inactive','suspended') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `password`, `role`, `name`, `phone`, `status`, `created_at`, `updated_at`) VALUES
(27, 'admission@school.edu', 'admission123', 'admission', 'Admission Officer', '9876543210', 'active', '2026-01-19 15:44:35', '2026-02-06 09:10:35'),
(28, 'admin@school.edu', 'admin123', 'admin', 'Admin User', '9999999999', 'active', '2026-01-19 15:51:39', '2026-01-20 11:38:02'),
(131, 'accounts@school.edu', 'accounts123', 'accountant', 'Accounts Officer', '9999999999', 'active', '2026-01-20 12:04:04', '2026-02-06 11:44:14'),
(136, 'library@school.edu', 'library123', 'librarian', 'Librarian', '9876500001', 'active', '2026-01-27 06:18:32', '2026-02-06 11:48:04'),
(250, 'nil@gmail.com', '9966332211', 'teacher', 'nilu maji', '9966332211', 'active', '2026-02-06 09:20:07', '2026-02-06 14:59:52'),
(256, 'kartik@gmail.com', '9876543210', 'teacher', 'Kartick da', '9876543210', 'active', '2026-02-07 10:09:26', '2026-02-07 10:09:26'),
(263, NULL, '10052001', 'student', 'Niladri Sekhar Maji', '9382472550', 'active', '2026-02-07 17:56:39', '2026-02-07 17:56:39');

-- --------------------------------------------------------

--
-- Structure for view `student_full_details`
--
DROP TABLE IF EXISTS `student_full_details`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `student_full_details`  AS SELECT `s`.`id` AS `id`, `s`.`roll_no` AS `roll_no`, `u`.`name` AS `name`, `u`.`email` AS `email`, `u`.`phone` AS `phone`, `s`.`class` AS `class`, `s`.`section` AS `section`, `s`.`date_of_birth` AS `date_of_birth`, `s`.`address` AS `address`, `s`.`father_name` AS `father_name`, `s`.`mother_name` AS `mother_name`, `s`.`guardian_phone` AS `guardian_phone`, `s`.`admission_date` AS `admission_date`, `s`.`blood_group` AS `blood_group`, `b`.`name` AS `batch_name`, `u`.`status` AS `status` FROM ((`students` `s` join `users` `u` on(`s`.`user_id` = `u`.`id`)) left join `batches` `b` on(`s`.`batch_id` = `b`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure for view `teacher_full_details`
--
DROP TABLE IF EXISTS `teacher_full_details`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `teacher_full_details`  AS SELECT `t`.`id` AS `id`, `t`.`employee_id` AS `employee_id`, `u`.`name` AS `name`, `u`.`email` AS `email`, `u`.`phone` AS `phone`, `t`.`subject` AS `subject`, `t`.`qualification` AS `qualification`, `t`.`experience` AS `experience`, `t`.`joining_date` AS `joining_date`, `u`.`status` AS `status` FROM (`teachers` `t` join `users` `u` on(`t`.`user_id` = `u`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure for view `timetable_view`
--
DROP TABLE IF EXISTS `timetable_view`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `timetable_view`  AS SELECT `t`.`id` AS `id`, `t`.`class_number` AS `class_number`, `t`.`section` AS `section`, `t`.`day_of_week` AS `day_of_week`, `ts`.`slot_name` AS `slot_name`, `ts`.`start_time` AS `start_time`, `ts`.`end_time` AS `end_time`, `ts`.`is_break` AS `is_break`, `s`.`name` AS `subject_name`, `s`.`code` AS `subject_code`, `te`.`employee_id` AS `employee_id`, `u`.`name` AS `teacher_name`, `t`.`room_number` AS `room_number`, `t`.`created_at` AS `created_at`, `t`.`updated_at` AS `updated_at` FROM ((((`timetable` `t` join `time_slots` `ts` on(`t`.`time_slot_id` = `ts`.`id`)) left join `subjects` `s` on(`t`.`subject_id` = `s`.`id`)) left join `teachers` `te` on(`t`.`teacher_id` = `te`.`id`)) left join `users` `u` on(`te`.`user_id` = `u`.`id`)) ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `announcements`
--
ALTER TABLE `announcements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_date` (`date`);

--
-- Indexes for table `batches`
--
ALTER TABLE `batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `classes`
--
ALTER TABLE `classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_class_number` (`class_number`),
  ADD KEY `idx_class_number` (`class_number`);

--
-- Indexes for table `fee_admission`
--
ALTER TABLE `fee_admission`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `fee_records`
--
ALTER TABLE `fee_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_student` (`student_id`);

--
-- Indexes for table `fee_structures`
--
ALTER TABLE `fee_structures`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_class_fee` (`class_id`);

--
-- Indexes for table `grievances`
--
ALTER TABLE `grievances`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_student` (`student_id`);

--
-- Indexes for table `library_books`
--
ALTER TABLE `library_books`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `isbn` (`isbn`),
  ADD KEY `idx_library_books_title` (`title`),
  ADD KEY `idx_library_books_author` (`author`),
  ADD KEY `idx_library_books_category` (`category`);

--
-- Indexes for table `library_issued_books`
--
ALTER TABLE `library_issued_books`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_issued_books_student` (`student_id`),
  ADD KEY `idx_issued_books_book` (`book_id`),
  ADD KEY `idx_issued_books_status` (`status`);

--
-- Indexes for table `online_study_videos`
--
ALTER TABLE `online_study_videos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `subject_id` (`subject_id`);

--
-- Indexes for table `requisitions`
--
ALTER TABLE `requisitions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `teacher_id` (`teacher_id`),
  ADD KEY `approved_by` (`approved_by`);

--
-- Indexes for table `sections`
--
ALTER TABLE `sections`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`code`),
  ADD KEY `idx_code` (`code`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_class_roll` (`class`,`section`,`roll_no`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_roll_no` (`roll_no`),
  ADD KEY `idx_class_section` (`class`,`section`);

--
-- Indexes for table `students_attendance`
--
ALTER TABLE `students_attendance`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_attendance` (`student_id`,`date`,`subject`),
  ADD KEY `idx_date` (`date`),
  ADD KEY `idx_student` (`student_id`),
  ADD KEY `idx_marked_by` (`marked_by`);

--
-- Indexes for table `student_applications`
--
ALTER TABLE `student_applications`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `application_no` (`application_no`);

--
-- Indexes for table `student_grievances`
--
ALTER TABLE `student_grievances`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`);

--
-- Indexes for table `student_requisition`
--
ALTER TABLE `student_requisition`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`);

--
-- Indexes for table `subjects`
--
ALTER TABLE `subjects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`code`);

--
-- Indexes for table `teachers`
--
ALTER TABLE `teachers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `employee_id` (`employee_id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_employee_id` (`employee_id`);

--
-- Indexes for table `teachers_requisition`
--
ALTER TABLE `teachers_requisition`
  ADD PRIMARY KEY (`id`),
  ADD KEY `teacher_id` (`teacher_id`);

--
-- Indexes for table `teacher_classes`
--
ALTER TABLE `teacher_classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_teacher_class` (`teacher_id`,`class`,`section`);

--
-- Indexes for table `teacher_grievance`
--
ALTER TABLE `teacher_grievance`
  ADD PRIMARY KEY (`id`),
  ADD KEY `teacher_id` (`teacher_id`);

--
-- Indexes for table `timetable`
--
ALTER TABLE `timetable`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_timetable_slot` (`class_number`,`section`,`day_of_week`,`time_slot_id`),
  ADD KEY `fk_time_slot` (`time_slot_id`),
  ADD KEY `fk_subject` (`subject_id`),
  ADD KEY `fk_teacher` (`teacher_id`);

--
-- Indexes for table `time_slots`
--
ALTER TABLE `time_slots`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_role` (`role`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `announcements`
--
ALTER TABLE `announcements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `batches`
--
ALTER TABLE `batches`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `classes`
--
ALTER TABLE `classes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=63;

--
-- AUTO_INCREMENT for table `fee_admission`
--
ALTER TABLE `fee_admission`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `fee_records`
--
ALTER TABLE `fee_records`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=151;

--
-- AUTO_INCREMENT for table `fee_structures`
--
ALTER TABLE `fee_structures`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `grievances`
--
ALTER TABLE `grievances`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `library_books`
--
ALTER TABLE `library_books`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `library_issued_books`
--
ALTER TABLE `library_issued_books`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `online_study_videos`
--
ALTER TABLE `online_study_videos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `requisitions`
--
ALTER TABLE `requisitions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sections`
--
ALTER TABLE `sections`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT for table `students`
--
ALTER TABLE `students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=121;

--
-- AUTO_INCREMENT for table `students_attendance`
--
ALTER TABLE `students_attendance`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `student_applications`
--
ALTER TABLE `student_applications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=90;

--
-- AUTO_INCREMENT for table `student_grievances`
--
ALTER TABLE `student_grievances`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `student_requisition`
--
ALTER TABLE `student_requisition`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `subjects`
--
ALTER TABLE `subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `teachers`
--
ALTER TABLE `teachers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=59;

--
-- AUTO_INCREMENT for table `teachers_requisition`
--
ALTER TABLE `teachers_requisition`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `teacher_classes`
--
ALTER TABLE `teacher_classes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `teacher_grievance`
--
ALTER TABLE `teacher_grievance`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `timetable`
--
ALTER TABLE `timetable`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=46;

--
-- AUTO_INCREMENT for table `time_slots`
--
ALTER TABLE `time_slots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=264;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `announcements`
--
ALTER TABLE `announcements`
  ADD CONSTRAINT `announcements_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `fee_records`
--
ALTER TABLE `fee_records`
  ADD CONSTRAINT `fee_records_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `fee_structures`
--
ALTER TABLE `fee_structures`
  ADD CONSTRAINT `fk_fee_structures_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `grievances`
--
ALTER TABLE `grievances`
  ADD CONSTRAINT `grievances_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `library_issued_books`
--
ALTER TABLE `library_issued_books`
  ADD CONSTRAINT `library_issued_books_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
  ADD CONSTRAINT `library_issued_books_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `library_books` (`id`);

--
-- Constraints for table `online_study_videos`
--
ALTER TABLE `online_study_videos`
  ADD CONSTRAINT `online_study_videos_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `requisitions`
--
ALTER TABLE `requisitions`
  ADD CONSTRAINT `requisitions_ibfk_1` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `requisitions_ibfk_2` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `students_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `students_attendance`
--
ALTER TABLE `students_attendance`
  ADD CONSTRAINT `fk_students_attendance_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_students_attendance_teacher` FOREIGN KEY (`marked_by`) REFERENCES `teachers` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `student_grievances`
--
ALTER TABLE `student_grievances`
  ADD CONSTRAINT `student_grievances_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `student_requisition`
--
ALTER TABLE `student_requisition`
  ADD CONSTRAINT `student_requisition_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `teachers`
--
ALTER TABLE `teachers`
  ADD CONSTRAINT `teachers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `teachers_requisition`
--
ALTER TABLE `teachers_requisition`
  ADD CONSTRAINT `teachers_requisition_ibfk_1` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `teacher_classes`
--
ALTER TABLE `teacher_classes`
  ADD CONSTRAINT `teacher_classes_ibfk_1` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `teacher_grievance`
--
ALTER TABLE `teacher_grievance`
  ADD CONSTRAINT `teacher_grievance_ibfk_1` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `timetable`
--
ALTER TABLE `timetable`
  ADD CONSTRAINT `fk_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_teacher` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_time_slot` FOREIGN KEY (`time_slot_id`) REFERENCES `time_slots` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
