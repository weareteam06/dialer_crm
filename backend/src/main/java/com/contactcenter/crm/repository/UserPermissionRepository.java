package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.Permission;
import com.contactcenter.crm.entity.User;
import com.contactcenter.crm.entity.UserPermission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserPermissionRepository extends JpaRepository<UserPermission, Long> {
    List<UserPermission> findByUser(User user);
    boolean existsByUserAndPermission(User user, Permission permission);
    void deleteByUser(User user);
}
