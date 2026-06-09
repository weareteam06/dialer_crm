package com.contactcenter.crm.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "calls")
public class Call extends AuditableEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id")
    private Lead lead;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_id")
    private Campaign campaign;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agent_id")
    private User agent;

    @Column(nullable = false, length = 32)
    private String phoneNumber;

    private Instant startTime;
    private Instant answerTime;
    private Instant endTime;
    private Long duration;
    private String recordingFile;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private CallStatus callStatus = CallStatus.INITIATED;

    @Column(length = 128)
    private String ariChannelId;
}
