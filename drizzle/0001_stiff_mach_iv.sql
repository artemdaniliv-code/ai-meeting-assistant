CREATE TABLE `analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transcriptId` int NOT NULL,
	`summary` text NOT NULL,
	`keyPoints` text NOT NULL,
	`actionItems` text NOT NULL,
	`sentiment` varchar(20),
	`sentimentScores` text,
	`analysisStatus` enum('pending','completed','failed') NOT NULL DEFAULT 'pending',
	`analysisError` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `analyses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recordings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`audioUrl` text NOT NULL,
	`duration` int NOT NULL,
	`detectedLanguage` varchar(10),
	`speakerCount` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `recordings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transcripts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recordingId` int NOT NULL,
	`rawTranscript` text NOT NULL,
	`speakerLabels` text NOT NULL,
	`translatedTranscript` text,
	`transcriptionStatus` enum('pending','completed','failed') NOT NULL DEFAULT 'pending',
	`transcriptionError` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transcripts_id` PRIMARY KEY(`id`)
);
