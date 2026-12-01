
package com.loansphere.service;

import org.springframework.stereotype.Service;

import com.loansphere.repository.CustomerRepository;
import com.loansphere.repository.LoanApplicationRepository;
import com.loansphere.repository.LoanProductRepository;
import java.util.UUID;

import org.springframework.transaction.annotation.Transactional;

import com.loansphere.dto.LoanApplicationRequestDTO;
import com.loansphere.dto.LoanApplicationResponseDTO;
import com.loansphere.entity.ApplicationStatus;
import com.loansphere.entity.Customer;
import com.loansphere.entity.LoanApplication;
import com.loansphere.entity.LoanProduct;
import com.loansphere.exception.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
public class LoanApplicationService {

    private final LoanApplicationRepository loanApplicationRepository;
    private final CustomerRepository customerRepository;
    private final LoanProductRepository loanProductRepository;

    public LoanApplicationService(
            LoanApplicationRepository loanApplicationRepository,
            CustomerRepository customerRepository,
            LoanProductRepository loanProductRepository) {

        this.loanApplicationRepository = loanApplicationRepository;
        this.customerRepository = customerRepository;
        this.loanProductRepository = loanProductRepository;
    }

    @Transactional
    public LoanApplicationResponseDTO createLoanApplication(
            LoanApplicationRequestDTO requestDTO) {

        // Step 1: Check whether customer exists
        Customer customer = customerRepository.findById(requestDTO.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with ID: " + requestDTO.getCustomerId()));

        // Step 2: Check whether loan product exists
        LoanProduct loanProduct = loanProductRepository.findById(requestDTO.getLoanProductId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Loan product not found with ID: " + requestDTO.getLoanProductId()));

        // Step 3: Check whether loan product is active
        if (!loanProduct.isActive()) {
            throw new IllegalArgumentException("Selected loan product is inactive");
        }

        // Step 4: Validate requested loan amount
        if (requestDTO.getRequestedAmount().compareTo(loanProduct.getMinLoanAmount()) < 0
                || requestDTO.getRequestedAmount().compareTo(loanProduct.getMaxLoanAmount()) > 0) {

            throw new IllegalArgumentException(
                    "Requested amount must be between "
                            + loanProduct.getMinLoanAmount()
                            + " and "
                            + loanProduct.getMaxLoanAmount());
        }

        // Step 5: Validate loan tenure
        if (requestDTO.getTenureMonths() < loanProduct.getMinTenure()
                || requestDTO.getTenureMonths() > loanProduct.getMaxTenure()) {

            throw new IllegalArgumentException(
                    "Tenure must be between "
                            + loanProduct.getMinTenure()
                            + " and "
                            + loanProduct.getMaxTenure()
                            + " months");
        }

        // Step 6: Create loan application
        LoanApplication application = new LoanApplication();

        application.setApplicationNumber(
                "LN" + UUID.randomUUID().toString()
                        .replace("-", "").substring(0, 12).toUpperCase());

        application.setCustomer(customer);
        application.setLoanProduct(loanProduct);
        application.setRequestedAmount(requestDTO.getRequestedAmount());
        application.setTenureMonths(requestDTO.getTenureMonths());
        application.setRemarks(requestDTO.getRemarks());
        application.setStatus(ApplicationStatus.PENDING);

        // Step 7: Save application
        LoanApplication savedApplication = loanApplicationRepository.save(application);

        // Step 8: Convert saved entity to response DTO
        return convertToDTO(savedApplication);
    }

    private LoanApplicationResponseDTO convertToDTO(LoanApplication application) {

        LoanApplicationResponseDTO dto = new LoanApplicationResponseDTO();

        dto.setId(application.getId());
        dto.setApplicationNumber(application.getApplicationNumber());

        dto.setCustomerId(application.getCustomer().getId());
        dto.setCustomerName(
                application.getCustomer().getFirstName() + " "
                        + application.getCustomer().getLastName());

        dto.setLoanProductId(application.getLoanProduct().getId());
        dto.setLoanProductName(application.getLoanProduct().getProductName());

        dto.setRequestedAmount(application.getRequestedAmount());
        dto.setTenureMonths(application.getTenureMonths());
        dto.setApplicationDate(application.getApplicationDate());
        dto.setStatus(application.getStatus());
        dto.setRemarks(application.getRemarks());
        dto.setDecisionRemarks(application.getDecisionRemarks());
        dto.setCreatedAt(application.getCreatedAt());
        dto.setUpdatedAt(application.getUpdatedAt());

        return dto;
    }

    public Page<LoanApplicationResponseDTO> getAllLoanApplications(Pageable pageable) {

        Page<LoanApplication> applications = loanApplicationRepository.findAll(pageable);

        return applications.map(this::convertToDTO);
    }

    public LoanApplicationResponseDTO getLoanApplicationById(Long id) {

        LoanApplication application = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Loan application not found with ID: " + id));

        return convertToDTO(application);
    }

    public Page<LoanApplicationResponseDTO> searchLoanApplications(
            String keyword, Pageable pageable) {

        Page<LoanApplication> applications = loanApplicationRepository
                .findByApplicationNumberContainingIgnoreCaseOrCustomer_FirstNameContainingIgnoreCaseOrCustomer_LastNameContainingIgnoreCase(
                        keyword, keyword, keyword, pageable);

        return applications.map(this::convertToDTO);
    }

    public Page<LoanApplicationResponseDTO> getLoanApplicationsByStatus(
            ApplicationStatus status, Pageable pageable) {

        Page<LoanApplication> applications = loanApplicationRepository.findByStatus(status, pageable);

        return applications.map(this::convertToDTO);
    }

    @Transactional
    public LoanApplicationResponseDTO startApplicationReview(Long id) {

        // Find application
        LoanApplication application = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Loan application not found with ID: " + id));

        // Check current status
        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending applications can be moved to under review");
        }

        // Update status
        application.setStatus(ApplicationStatus.UNDER_REVIEW);

        // Save updated application
        LoanApplication updatedApplication = loanApplicationRepository.save(application);

        return convertToDTO(updatedApplication);
    }

    @Transactional
    public LoanApplicationResponseDTO approveLoanApplication(
            Long id, String decisionRemarks) {

        // Step 1: Find application
        LoanApplication application = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Loan application not found with ID: " + id));

        // Step 2: Check application status
        if (application.getStatus() != ApplicationStatus.UNDER_REVIEW) {
            throw new IllegalArgumentException(
                    "Only applications under review can be approved");
        }

        // Step 3: Update status
        application.setStatus(ApplicationStatus.APPROVED);

        // Step 4: Save decision remarks
        application.setDecisionRemarks(decisionRemarks);

        // Step 5: Save updated application
        LoanApplication updatedApplication = loanApplicationRepository.save(application);

        // Step 6: Return response
        return convertToDTO(updatedApplication);
    }

    @Transactional
    public LoanApplicationResponseDTO rejectLoanApplication(
            Long id, String decisionRemarks) {

        // Step 1: Find application
        LoanApplication application = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Loan application not found with ID: " + id));

        // Step 2: Check application status
        if (application.getStatus() != ApplicationStatus.UNDER_REVIEW) {
            throw new IllegalArgumentException(
                    "Only applications under review can be rejected");
        }

        // Step 3: Validate rejection reason
        if (decisionRemarks == null || decisionRemarks.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Rejection reason is required");
        }

        // Step 4: Update status
        application.setStatus(ApplicationStatus.REJECTED);

        // Step 5: Save rejection reason
        application.setDecisionRemarks(decisionRemarks.trim());

        // Step 6: Save updated application
        LoanApplication updatedApplication = loanApplicationRepository.save(application);

        // Step 7: Return response
        return convertToDTO(updatedApplication);
    }

}
