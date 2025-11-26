-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Nov 26, 2025 at 02:27 PM
-- Server version: 8.4.3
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
  `aptmtid` int NOT NULL AUTO_INCREMENT,
  `aptmtDateAndTime` datetime NOT NULL,
  `status` enum('pending','finished','cancelled','') NOT NULL,
  `serviceid` int NOT NULL,
  `userid` int NOT NULL,
  `clinicid` int NOT NULL,
  `petid` int NOT NULL,
  PRIMARY KEY (`aptmtid`),
  KEY `aptmt_user_con` (`userid`),
  KEY `aptmt_vetclinic_con` (`clinicid`),
  KEY `aptmt_pet_con` (`petid`),
  KEY `fk_serviceid` (`serviceid`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `appointment`
--

INSERT INTO `appointment` (`aptmtid`, `aptmtDateAndTime`, `status`, `serviceid`, `userid`, `clinicid`, `petid`) VALUES
(1, '2025-11-28 02:21:00', 'pending', 1, 1, 1, 2);

-- --------------------------------------------------------

--
-- Table structure for table `feedback`
--

DROP TABLE IF EXISTS `feedback`;
CREATE TABLE IF NOT EXISTS `feedback` (
  `feedbackid` int NOT NULL AUTO_INCREMENT,
  `rating` int NOT NULL,
  `comment` text,
  `userid` int NOT NULL,
  PRIMARY KEY (`feedbackid`),
  KEY `fk_feedback_userid` (`userid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `pet`
--

DROP TABLE IF EXISTS `pet`;
CREATE TABLE IF NOT EXISTS `pet` (
  `petid` int NOT NULL AUTO_INCREMENT,
  `pname` varchar(45) NOT NULL,
  `species` varchar(45) NOT NULL,
  `breed` varchar(45) NOT NULL,
  `birthdate` date NOT NULL,
  `imagePath` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `userid` int NOT NULL,
  PRIMARY KEY (`petid`),
  KEY `pet_user_con` (`userid`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `pet`
--

INSERT INTO `pet` (`petid`, `pname`, `species`, `breed`, `birthdate`, `imagePath`, `userid`) VALUES
(1, 'Ronald', 'Cat', 'Persian', '2025-07-25', '/uploads/pets/1_Persian_in_Cat_Cafe.jpg', 1),
(2, 'Billu', 'Dog', 'Chihuahua', '2025-07-25', '/uploads/pets/pets_1764158628398.jpg', 1);

-- --------------------------------------------------------

--
-- Table structure for table `service`
--

DROP TABLE IF EXISTS `service`;
CREATE TABLE IF NOT EXISTS `service` (
  `serviceid` int NOT NULL AUTO_INCREMENT,
  `serviceName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `serviceDesc` text NOT NULL,
  `clinicid` int NOT NULL,
  PRIMARY KEY (`serviceid`),
  KEY `fk_clinicid` (`clinicid`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `service`
--

INSERT INTO `service` (`serviceid`, `serviceName`, `serviceDesc`, `clinicid`) VALUES
(1, 'Grooming', 'Washing and cleaning for pets (includes hair trimming)', 1);

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
CREATE TABLE IF NOT EXISTS `user` (
  `userid` int NOT NULL AUTO_INCREMENT,
  `fname` varchar(45) NOT NULL,
  `lname` varchar(45) NOT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `phoneNum` varchar(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `role` enum('user','admin','','') NOT NULL,
  `imagePath` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`userid`),
  UNIQUE KEY `phoneNum` (`phoneNum`),
  KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`userid`, `fname`, `lname`, `email`, `password`, `phoneNum`, `role`, `imagePath`) VALUES
(1, 'gabriel', 'cada', 'gab@gmail.com', '$2a$10$UBAXHSBgTDl/IXEwM5tGquXWK5R7zL82DKKxFHzBUztwLvz39hCQi', '09965836271', 'user', '/uploads/users/users_1.jpg'),
(2, 'Majd', 'Bilal', 'majd@gmail.com', '$2a$10$UBAXHSBgTDl/IXEwM5tGquXWK5R7zL82DKKxFHzBUztwLvz39hCQi', '09695995888', 'user', '/uploads/users/users_2.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `vetclinic`
--

DROP TABLE IF EXISTS `vetclinic`;
CREATE TABLE IF NOT EXISTS `vetclinic` (
  `clinicid` int NOT NULL AUTO_INCREMENT,
  `cname` varchar(45) NOT NULL,
  `location` varchar(100) NOT NULL,
  `imagePath` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`clinicid`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `vetclinic`
--

INSERT INTO `vetclinic` (`clinicid`, `cname`, `location`, `imagePath`) VALUES
(1, 'Fusion Veterinary Orthopedius', 'Eagle Crest Phase 1, Bakakeng Norte', ''),
(2, 'BondVet', 'Marcos Highway, Bakakeng Central', '');

--
-- Constraints for dumped tables
--

--
-- Constraints for table `appointment`
--
ALTER TABLE `appointment`
  ADD CONSTRAINT `fk_aptmt_clinicid` FOREIGN KEY (`clinicid`) REFERENCES `vetclinic` (`clinicid`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_petid` FOREIGN KEY (`petid`) REFERENCES `pet` (`petid`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_serviceid` FOREIGN KEY (`serviceid`) REFERENCES `service` (`serviceid`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_userid` FOREIGN KEY (`userid`) REFERENCES `user` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `feedback`
--
ALTER TABLE `feedback`
  ADD CONSTRAINT `fk_feedback_userid` FOREIGN KEY (`userid`) REFERENCES `user` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `pet`
--
ALTER TABLE `pet`
  ADD CONSTRAINT `fk_ownerid` FOREIGN KEY (`userid`) REFERENCES `user` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `service`
--
ALTER TABLE `service`
  ADD CONSTRAINT `fk_clinicid` FOREIGN KEY (`clinicid`) REFERENCES `vetclinic` (`clinicid`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
