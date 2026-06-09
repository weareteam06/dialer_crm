package com.contactcenter.crm.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.SQLRestriction;

import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "campaigns")
@SQLRestriction("deleted = false")
public class Campaign extends AuditableEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 140)
    private String campaignName;
    @Column(nullable = false, length = 80)
    private String campaignType;
    @Column(nullable = false)
    private boolean active = true;
    private LocalDate startDate;
    private LocalDate endDate;
}
