CREATE TABLE `drivers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`licenseNumber` varchar(50) NOT NULL,
	`licenseExpiry` date NOT NULL,
	`vehicleType` varchar(50) NOT NULL,
	`vehicleMake` varchar(50) NOT NULL,
	`vehicleModel` varchar(50) NOT NULL,
	`vehicleYear` int NOT NULL,
	`licensePlate` varchar(20) NOT NULL,
	`insuranceProvider` varchar(100),
	`insuranceExpiry` date,
	`isVerified` boolean NOT NULL DEFAULT false,
	`isActive` boolean NOT NULL DEFAULT false,
	`currentLatitude` float,
	`currentLongitude` float,
	`lastLocationUpdate` timestamp,
	`totalRides` int NOT NULL DEFAULT 0,
	`averageRating` float NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `drivers_id` PRIMARY KEY(`id`),
	CONSTRAINT `drivers_userId_unique` UNIQUE(`userId`),
	CONSTRAINT `drivers_licenseNumber_unique` UNIQUE(`licenseNumber`),
	CONSTRAINT `drivers_licensePlate_unique` UNIQUE(`licensePlate`)
);
--> statement-breakpoint
CREATE TABLE `earnings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`driverId` int NOT NULL,
	`rideId` int NOT NULL,
	`grossEarnings` decimal(10,2) NOT NULL,
	`platformFee` decimal(10,2) NOT NULL,
	`netEarnings` decimal(10,2) NOT NULL,
	`payoutStatus` enum('pending','processed','failed') NOT NULL DEFAULT 'pending',
	`payoutDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `earnings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`rideId` int,
	`type` varchar(50) NOT NULL,
	`title` text NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rideId` int NOT NULL,
	`userId` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'USD',
	`paymentMethod` varchar(50),
	`stripePaymentIntentId` varchar(100),
	`stripeChargeId` varchar(100),
	`status` enum('pending','succeeded','failed','refunded') NOT NULL DEFAULT 'pending',
	`failureReason` text,
	`processedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `payments_stripePaymentIntentId_unique` UNIQUE(`stripePaymentIntentId`)
);
--> statement-breakpoint
CREATE TABLE `rideRequests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rideId` int NOT NULL,
	`driverId` int NOT NULL,
	`status` enum('sent','accepted','rejected','expired') NOT NULL DEFAULT 'sent',
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	`respondedAt` timestamp,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rideRequests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `riders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`emergencyContact` varchar(100),
	`emergencyPhone` varchar(20),
	`preferredPaymentMethod` varchar(50),
	`homeAddress` text,
	`workAddress` text,
	`totalRides` int NOT NULL DEFAULT 0,
	`averageRating` float NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `riders_id` PRIMARY KEY(`id`),
	CONSTRAINT `riders_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `rides` (
	`id` int AUTO_INCREMENT NOT NULL,
	`riderId` int NOT NULL,
	`driverId` int,
	`pickupLatitude` float NOT NULL,
	`pickupLongitude` float NOT NULL,
	`pickupAddress` text NOT NULL,
	`dropoffLatitude` float NOT NULL,
	`dropoffLongitude` float NOT NULL,
	`dropoffAddress` text NOT NULL,
	`status` enum('requested','accepted','arrived','in_progress','completed','cancelled') NOT NULL DEFAULT 'requested',
	`estimatedDistance` float,
	`estimatedDuration` int,
	`actualDistance` float,
	`actualDuration` int,
	`baseFare` decimal(10,2),
	`distanceFare` decimal(10,2),
	`timeFare` decimal(10,2),
	`surgePricing` decimal(5,2) DEFAULT '1.00',
	`totalFare` decimal(10,2),
	`paymentMethod` varchar(50),
	`paymentStatus` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`stripePaymentIntentId` varchar(100),
	`riderRating` int,
	`riderReview` text,
	`driverRating` int,
	`driverReview` text,
	`requestedAt` timestamp NOT NULL DEFAULT (now()),
	`acceptedAt` timestamp,
	`arrivedAt` timestamp,
	`startedAt` timestamp,
	`completedAt` timestamp,
	`cancelledAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rides_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('rider','driver','admin') NOT NULL DEFAULT 'rider';--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `profilePicture` text;--> statement-breakpoint
CREATE INDEX `drivers_userId_idx` ON `drivers` (`userId`);--> statement-breakpoint
CREATE INDEX `drivers_isActive_idx` ON `drivers` (`isActive`);--> statement-breakpoint
CREATE INDEX `earnings_driverId_idx` ON `earnings` (`driverId`);--> statement-breakpoint
CREATE INDEX `earnings_rideId_idx` ON `earnings` (`rideId`);--> statement-breakpoint
CREATE INDEX `notifications_userId_idx` ON `notifications` (`userId`);--> statement-breakpoint
CREATE INDEX `notifications_rideId_idx` ON `notifications` (`rideId`);--> statement-breakpoint
CREATE INDEX `notifications_isRead_idx` ON `notifications` (`isRead`);--> statement-breakpoint
CREATE INDEX `payments_rideId_idx` ON `payments` (`rideId`);--> statement-breakpoint
CREATE INDEX `payments_userId_idx` ON `payments` (`userId`);--> statement-breakpoint
CREATE INDEX `payments_stripePaymentIntentId_idx` ON `payments` (`stripePaymentIntentId`);--> statement-breakpoint
CREATE INDEX `rideRequests_rideId_idx` ON `rideRequests` (`rideId`);--> statement-breakpoint
CREATE INDEX `rideRequests_driverId_idx` ON `rideRequests` (`driverId`);--> statement-breakpoint
CREATE INDEX `rideRequests_status_idx` ON `rideRequests` (`status`);--> statement-breakpoint
CREATE INDEX `riders_userId_idx` ON `riders` (`userId`);--> statement-breakpoint
CREATE INDEX `rides_riderId_idx` ON `rides` (`riderId`);--> statement-breakpoint
CREATE INDEX `rides_driverId_idx` ON `rides` (`driverId`);--> statement-breakpoint
CREATE INDEX `rides_status_idx` ON `rides` (`status`);