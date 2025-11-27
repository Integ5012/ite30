-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Nov 27, 2025 at 11:30 AM
-- Server version: 9.1.0
-- PHP Version: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `nestvet`
--

-- --------------------------------------------------------

--
-- Table structure for table `appointment`
--

DROP TABLE IF EXISTS `appointment`;
CREATE TABLE IF NOT EXISTS `appointment` (
  `aptmtid` int NOT NULL,
  `aptmtDateAndTime` datetime NOT NULL,
  `status` enum('pending','accepted','declined','completed','cancelled') NOT NULL DEFAULT 'pending',
  `serviceid` int NOT NULL,
  `userid` int NOT NULL,
  `clinicid` int NOT NULL,
  `petid` int NOT NULL,
  PRIMARY KEY (`aptmtid`),
  KEY `aptmt_user_con` (`userid`),
  KEY `aptmt_vetclinic_con` (`clinicid`),
  KEY `aptmt_pet_con` (`petid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `appointment`
--

INSERT INTO `appointment` (`aptmtid`, `aptmtDateAndTime`, `status`, `serviceid`, `userid`, `clinicid`, `petid`) VALUES
(1, '2025-10-27 15:39:00', 'accepted', 0, 2, 1, 1),
(2, '2025-10-27 15:46:00', 'pending', 0, 2, 2, 2);

-- --------------------------------------------------------

--
-- Table structure for table `clinic_admin`
--

DROP TABLE IF EXISTS `clinic_admin`;
CREATE TABLE IF NOT EXISTS `clinic_admin` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userid` int NOT NULL,
  `clinicid` int NOT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `is_owner` tinyint(1) NOT NULL DEFAULT '0',
  `requested_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `approved_by` int DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_clinic` (`userid`,`clinicid`),
  KEY `userid` (`userid`),
  KEY `clinicid` (`clinicid`),
  KEY `approved_by` (`approved_by`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `clinic_admin`
--

INSERT INTO `clinic_admin` (`id`, `userid`, `clinicid`, `status`, `is_owner`, `requested_at`, `approved_by`, `approved_at`) VALUES
(1, 2, 1, 'approved', 1, '2025-11-27 07:42:54', NULL, '2025-11-27 07:42:54'),
(2, 1, 1, 'approved', 1, '2025-11-27 07:42:54', NULL, '2025-11-27 07:42:54'),
(4, 3, 1, 'approved', 0, '2025-11-27 07:47:33', 2, '2025-11-27 08:06:28');

-- --------------------------------------------------------

--
-- Table structure for table `pet`
--

DROP TABLE IF EXISTS `pet`;
CREATE TABLE IF NOT EXISTS `pet` (
  `petid` int NOT NULL,
  `pname` varchar(45) NOT NULL,
  `species` varchar(45) NOT NULL,
  `breed` varchar(45) NOT NULL,
  `birthdate` date NOT NULL,
  `userid` int NOT NULL,
  PRIMARY KEY (`petid`),
  KEY `pet_user_con` (`userid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `pet`
--

INSERT INTO `pet` (`petid`, `pname`, `species`, `breed`, `birthdate`, `userid`) VALUES
(1, 'Cardo', 'Dog', 'Chihuahua', '2025-10-27', 2),
(2, 'Danny', 'Dog', 'Chihuahua', '2025-10-27', 2);

-- --------------------------------------------------------

--
-- Table structure for table `service`
--

DROP TABLE IF EXISTS `service`;
CREATE TABLE IF NOT EXISTS `service` (
  `serviceid` int NOT NULL AUTO_INCREMENT,
  `serviceName` varchar(100) NOT NULL,
  `description` text,
  PRIMARY KEY (`serviceid`)
) ENGINE=MyISAM AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `service`
--

INSERT INTO `service` (`serviceid`, `serviceName`, `description`) VALUES
(1, 'General Check-up', NULL),
(2, 'Vaccination', NULL),
(3, 'Dental Cleaning', NULL),
(4, 'X-Ray', NULL),
(5, 'Orthopedic Surgery', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
CREATE TABLE IF NOT EXISTS `user` (
  `userid` int NOT NULL AUTO_INCREMENT,
  `fname` varchar(45) NOT NULL,
  `lname` varchar(45) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phoneNum` varchar(11) NOT NULL,
  `role` enum('client','admin') NOT NULL DEFAULT 'client',
  `imagePath` text,
  `clinicid` int DEFAULT NULL,
  PRIMARY KEY (`userid`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `phoneNum` (`phoneNum`),
  KEY `fk_user_clinicid` (`clinicid`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`userid`, `fname`, `lname`, `email`, `password`, `phoneNum`, `role`, `imagePath`, `clinicid`) VALUES
(1, 'Nico', 'Nico', 'nico@gmail.comnn', '$2b$10$MFS/VcWteduiC2Bw.yEAK.vsz7DRG98qvSVD6NwPhFNsVDPW62vT2', '09927882026', 'admin', NULL, 1),
(2, 'Gabriel', 'Cada', 'gabriel@gmail.com', '$2b$10$F4y89yea.lDyZxnSsOEa6edUJIaXjS60Z90WFrrE1cWrAos71ttI.', '07080708078', 'admin', NULL, 1),
(3, 'Test', 'User', 'dcada@gmail.com', '$2b$10$nr/v9cy3tjpVPx0g3RGQ7uf47c8KqyQdjnswZCNo8e5itsRUfCje6', '09123456789', 'admin', NULL, 1);

-- --------------------------------------------------------

--
-- Table structure for table `vetclinic`
--

DROP TABLE IF EXISTS `vetclinic`;
CREATE TABLE IF NOT EXISTS `vetclinic` (
  `clinicid` int NOT NULL,
  `cname` varchar(45) NOT NULL,
  `location` varchar(100) NOT NULL,
  PRIMARY KEY (`clinicid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `vetclinic`
--

INSERT INTO `vetclinic` (`clinicid`, `cname`, `location`) VALUES
(1, 'Fusion Veterinary Orthopedics', 'Eagle Crest Phase 1, Bakakeng Norte'),
(2, 'BondVet', 'Marcos Highway, Bakakeng Central'),
(3, 'The Good Shepherd Vet Clinic', 'Purok 5, Dontogan'),
(4, 'Baguio Animal Hospital', '120 Magsaysay Ave, New Lucban');

--
-- Constraints for dumped tables
--

--
-- Constraints for table `appointment`
--
ALTER TABLE `appointment`
  ADD CONSTRAINT `aptmt_pet_con` FOREIGN KEY (`petid`) REFERENCES `pet` (`petid`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `aptmt_vetclinic_con` FOREIGN KEY (`clinicid`) REFERENCES `vetclinic` (`clinicid`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `clinic_admin`
--
ALTER TABLE `clinic_admin`
  ADD CONSTRAINT `clinic_admin_clinic_fk` FOREIGN KEY (`clinicid`) REFERENCES `vetclinic` (`clinicid`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
