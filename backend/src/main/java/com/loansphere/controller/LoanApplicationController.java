
package com.loansphere.controller;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.loansphere.dto.LoanApplicationRequestDTO;
import com.loansphere.dto.LoanApplicationResponseDTO;
import com.loansphere.entity.ApplicationStatus;
import com.loansphere.service.LoanApplicationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/loan-applications")
public class LoanApplicationController {

    private final LoanApplicationService loanApplicationService;

    public LoanApplicationController(
            LoanApplicationService loanApplicationService) {
        this.loanApplicationService = loanApplicationService;
    }

    // Create Loan Application
    @PostMapping
    public ResponseEntity<LoanApplicationResponseDTO> createLoanApplication(
            @Valid @RequestBody LoanApplicationRequestDTO requestDTO) {

        LoanApplicationResponseDTO response = loanApplicationService.createLoanApplication(requestDTO);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // Get All Loan Applications with Pagination and Sorting
    @GetMapping
    public ResponseEntity<Page<LoanApplicationResponseDTO>> getAllLoanApplications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        validatePagination(page, size, sortBy);

        Sort.Direction sortDirection = Sort.Direction.fromString(direction);

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortBy));

        return ResponseEntity.ok(
                loanApplicationService.getAllLoanApplications(pageable));
    }

    // Get Loan Application by ID
    @GetMapping("/{id}")
    public ResponseEntity<LoanApplicationResponseDTO> getLoanApplicationById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                loanApplicationService.getLoanApplicationById(id));
    }

    // Search Loan Applications
    @GetMapping("/search")
    public ResponseEntity<Page<LoanApplicationResponseDTO>> searchLoanApplications(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        validatePagination(page, size, sortBy);

        Sort.Direction sortDirection = Sort.Direction.fromString(direction);

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortBy));

        return ResponseEntity.ok(
                loanApplicationService.searchLoanApplications(keyword, pageable));
    }

    // Filter Loan Applications by Status
    @GetMapping("/filter")
    public ResponseEntity<Page<LoanApplicationResponseDTO>> getLoanApplicationsByStatus(
            @RequestParam ApplicationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        validatePagination(page, size, sortBy);

        Sort.Direction sortDirection = Sort.Direction.fromString(direction);

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortBy));

        return ResponseEntity.ok(
                loanApplicationService.getLoanApplicationsByStatus(status, pageable));
    }

    // Start Application Review
    @PatchMapping("/{id}/review")
    public ResponseEntity<LoanApplicationResponseDTO> startApplicationReview(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                loanApplicationService.startApplicationReview(id));
    }

    // Approve Loan Application
    @PatchMapping("/{id}/approve")
    public ResponseEntity<LoanApplicationResponseDTO> approveLoanApplication(
            @PathVariable Long id,
            @RequestParam String decisionRemarks) {

        return ResponseEntity.ok(
                loanApplicationService.approveLoanApplication(id, decisionRemarks));
    }

    // Reject Loan Application
    @PatchMapping("/{id}/reject")
    public ResponseEntity<LoanApplicationResponseDTO> rejectLoanApplication(
            @PathVariable Long id,
            @RequestParam String decisionRemarks) {

        return ResponseEntity.ok(
                loanApplicationService.rejectLoanApplication(id, decisionRemarks));
    }

    // Validate Pagination and Sorting
    private void validatePagination(int page, int size, String sortBy) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100");
        }

        if (!java.util.Set.of(
                "id",
                "applicationNumber",
                "applicationDate",
                "requestedAmount",
                "tenureMonths",
                "status",
                "createdAt").contains(sortBy)) {

            throw new IllegalArgumentException(
                    "Invalid sorting field: " + sortBy);
        }
    }
}
