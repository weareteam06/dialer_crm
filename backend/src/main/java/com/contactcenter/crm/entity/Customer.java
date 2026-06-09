package com.contactcenter.crm.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.SQLRestriction;

@Getter
@Setter
@Entity
@Table(name = "customers")
@SQLRestriction("deleted = false")
public class Customer extends AuditableEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String firstName;
    @Column(nullable = false, length = 80)
    private String lastName;
    @Column(nullable = false, length = 32)
    private String mobile;
    @Column(length = 32)
    private String alternateMobile;
    @Column(length = 160)
    private String email;
    @Column(length = 80)
    private String city;
    @Column(length = 80)
    private String state;
    @Column(length = 80)
    private String source;
    @Column(columnDefinition = "text")
    private String remarks;
}
