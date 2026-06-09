package com.contactcenter.crm.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "asterisk_events")
public class AsteriskEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String eventType;

    @Column(length = 128)
    private String channelId;

    @Column(length = 128)
    private String bridgeId;

    @Column(nullable = false)
    private Instant receivedAt;

    @Column(columnDefinition = "text", nullable = false)
    private String payload;
}
