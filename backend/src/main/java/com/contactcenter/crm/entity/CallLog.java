package com.contactcenter.crm.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "call_logs")
public class CallLog extends AuditableEntity {
    @Id
    @Column(length = 64)
    private String callId;

    @Column(nullable = false, length = 32)
    private String phoneNumber;

    @Column(nullable = false, length = 32)
    private String status;

    @ManyToOne(fetch = FetchType.LAZY)
    private User agent;
}
