package com.contactcenter.crm.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "campaign_dialer_configs")
public class CampaignDialerConfig extends AuditableEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "campaign_id", unique = true)
    private Campaign campaign;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private DialerMode mode = DialerMode.PROGRESSIVE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private DistributionStrategy distributionStrategy = DistributionStrategy.ROUND_ROBIN;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private CampaignDialerState state = CampaignDialerState.STOPPED;

    @Column(nullable = false)
    private int maxAttempts = 3;

    @Column(nullable = false)
    private int retryDelayMinutes = 60;

    @Column(nullable = false)
    private double safetyFactor = 0.85;

    @Column(nullable = false)
    private double maxAbandonRate = 0.03;

    @Column(nullable = false)
    private double dialRatio = 1.0;

    private String startCron;
    private String stopCron;
    private Instant lastStartedAt;
    private Instant lastStoppedAt;
}
