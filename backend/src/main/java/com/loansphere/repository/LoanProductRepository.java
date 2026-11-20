
package com.loansphere.repository;

import com.loansphere.entity.LoanProduct;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoanProductRepository
        extends JpaRepository<LoanProduct, Long> {

    boolean existsByProductCode(String productCode);

    List<LoanProduct> findByProductNameContainingIgnoreCaseOrProductCodeContainingIgnoreCase(
            String productName,
            String productCode);

    Page<LoanProduct> findByActive(boolean active, Pageable pageable);
}
