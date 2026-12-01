
package com.loansphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.loansphere.entity.ApplicationStatus;
import com.loansphere.entity.LoanApplication;

@Repository
public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {
    Page<LoanApplication> findByApplicationNumberContainingIgnoreCaseOrCustomer_FirstNameContainingIgnoreCaseOrCustomer_LastNameContainingIgnoreCase(
            String applicationNumber,
            String firstName,
            String lastName,
            Pageable pageable);

    Page<LoanApplication> findByStatus(
            ApplicationStatus status,
            Pageable pageable);
}
