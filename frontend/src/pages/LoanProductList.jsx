
import { useEffect, useState } from "react";

import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    CircularProgress,
    TextField,
    Button,
    InputAdornment,
    MenuItem,
    Snackbar,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";

import {
    getAllLoanProducts,
    searchLoanProducts,
    deleteLoanProduct,
    updateLoanProductStatus,
    searchLoanProductsByStatus
} from "../services/loanProductService";

function LoanProductList() {

    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(5);
    const [totalElements, setTotalElements] = useState(0);

    const [searchKeyword, setSearchKeyword] = useState("");
    const [isSearching, setIsSearching] = useState(false);

    const [statusFilter, setStatusFilter] = useState("all");

    const [sortBy, setSortBy] = useState("id");
    const [direction, setDirection] = useState("asc");

    const [popup, setPopup] = useState({
        open: false,
        message: "",
        severity: "success"
    });

    const [deleteDialog, setDeleteDialog] = useState({
        open: false,
        productId: null
    });

    // Popup notification helper
    const showPopup = (message, severity = "success") => {
        setPopup({
            open: true,
            message,
            severity
        });
    };

    // Fetch loan products
    const fetchLoanProducts = async (
        page = currentPage,
        size = pageSize
    ) => {
        try {
            setLoading(true);
            setError("");

            setIsSearching(
                statusFilter === "all" &&
                Boolean(searchKeyword.trim())
            );

            let data;

            if (statusFilter === "all") {

                if (searchKeyword.trim()) {
                    data = await searchLoanProducts(
                        searchKeyword.trim()
                    );
                } else {
                    data = await getAllLoanProducts(
                        page,
                        size,
                        sortBy,
                        direction
                    );
                }

            } else {

                data = await searchLoanProductsByStatus(
                    statusFilter === "true",
                    searchKeyword.trim(),
                    page,
                    size,
                    sortBy,
                    direction
                );

            }

            // Handle List or Page response
            if (Array.isArray(data)) {
                setProducts(data);
                setTotalElements(data.length);
            } else {
                setProducts(data.content || []);
                setTotalElements(data.totalElements || 0);
            }

        } catch (err) {
            setError("Failed to load loan products.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch when filters, sorting or pagination changes
    useEffect(() => {
        fetchLoanProducts();
    }, [
        currentPage,
        pageSize,
        statusFilter,
        sortBy,
        direction
    ]);

    // Search
    const handleSearch = () => {
        setCurrentPage(0);
        fetchLoanProducts(0, pageSize);
    };

    // Clear search and filters
    const handleClear = () => {
        setSearchKeyword("");
        setStatusFilter("all");
        setSortBy("id");
        setDirection("asc");
        setCurrentPage(0);
    };

    // Change product status
    const handleStatusChange = async (product) => {
        try {
            await updateLoanProductStatus(
                product.id,
                !product.active
            );

            showPopup(
                `Loan product ${product.active ? "deactivated" : "activated"
                } successfully!`
            );

            fetchLoanProducts(currentPage, pageSize);

        } catch (err) {
            showPopup(
                "Failed to update loan product status.",
                "error"
            );
            console.error(err);
        }
    };

    // Open delete confirmation dialog
    const handleDelete = (id) => {
        setDeleteDialog({
            open: true,
            productId: id
        });
    };

    // Confirm deletion
    const confirmDelete = async () => {
        const id = deleteDialog.productId;

        if (id === null) return;

        try {
            await deleteLoanProduct(id);

            setDeleteDialog({
                open: false,
                productId: null
            });

            showPopup("Loan product deleted successfully!");

            if (products.length === 1 && currentPage > 0) {
                setCurrentPage((prev) => prev - 1);
            } else {
                fetchLoanProducts(currentPage, pageSize);
            }

        } catch (err) {
            setDeleteDialog({
                open: false,
                productId: null
            });

            showPopup(
                "Failed to delete loan product.",
                "error"
            );

            console.error(err);
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                backgroundColor: "#f5f7fb",
                p: { xs: 2, md: 4 }
            }}
        >

            {/* Page Header */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", sm: "center" },
                    flexDirection: { xs: "column", sm: "row" },
                    gap: 2,
                    mb: 3
                }}
            >
                <Box>
                    <Typography
                        variant="h4"
                        fontWeight="700"
                        color="#172b4d"
                        mb={1}
                    >
                        Loan Products
                    </Typography>

                    <Typography color="text.secondary">
                        Manage loan products, interest rates and configurations.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate("/loan-products/add")}
                    sx={{
                        backgroundColor: "#2563eb",
                        px: 3,
                        py: 1.2,
                        borderRadius: 2,
                        fontWeight: 600,
                        textTransform: "none",
                        "&:hover": {
                            backgroundColor: "#1d4ed8"
                        }
                    }}
                >
                    Add Loan Product
                </Button>
            </Box>

            {/* Table Card */}
            <Paper
                elevation={0}
                sx={{
                    border: "1px solid #e5eaf2",
                    borderRadius: 3,
                    overflow: "hidden",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.04)"
                }}
            >

                {/* Search and Filters */}
                <Box
                    sx={{
                        p: 2.5,
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 2,
                        flexWrap: "wrap",
                        borderBottom: "1px solid #e5eaf2"
                    }}
                >
                    <TextField
                        size="small"
                        placeholder="Search by product name or code..."
                        value={searchKeyword}
                        onChange={(e) =>
                            setSearchKeyword(e.target.value)
                        }
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                handleSearch();
                            }
                        }}
                        sx={{
                            width: { xs: "100%", sm: 350 },
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                backgroundColor: "#fff"
                            }
                        }}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Button
                                        onClick={handleSearch}
                                        sx={{
                                            textTransform: "none"
                                        }}
                                    >
                                        Search
                                    </Button>
                                </InputAdornment>
                            )
                        }}
                    />

                    <TextField
                        select
                        size="small"
                        label="Filter by Status"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setCurrentPage(0);
                        }}
                        sx={{ minWidth: 160 }}
                    >
                        <MenuItem value="all">All Products</MenuItem>
                        <MenuItem value="true">Active</MenuItem>
                        <MenuItem value="false">Inactive</MenuItem>
                    </TextField>

                    <TextField
                        select
                        size="small"
                        label="Sort By"
                        value={sortBy}
                        onChange={(e) => {
                            setSortBy(e.target.value);
                            setCurrentPage(0);
                        }}
                        sx={{ minWidth: 150 }}
                    >
                        <MenuItem value="id">Default</MenuItem>
                        <MenuItem value="productName">Product Name</MenuItem>
                        <MenuItem value="productCode">Product Code</MenuItem>
                        <MenuItem value="interestRate">Interest Rate</MenuItem>
                        <MenuItem value="createdAt">Created Date</MenuItem>
                    </TextField>

                    <TextField
                        select
                        size="small"
                        label="Direction"
                        value={direction}
                        onChange={(e) => {
                            setDirection(e.target.value);
                            setCurrentPage(0);
                        }}
                        sx={{ minWidth: 130 }}
                    >
                        <MenuItem value="asc">Ascending</MenuItem>
                        <MenuItem value="desc">Descending</MenuItem>
                    </TextField>

                    <Button
                        variant="outlined"
                        onClick={handleClear}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none"
                        }}
                    >
                        Clear
                    </Button>
                </Box>

                {/* Loading, Error and Table */}
                {loading ? (

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            p: 6
                        }}
                    >
                        <CircularProgress />
                    </Box>

                ) : error ? (

                    <Box sx={{ p: 3 }}>
                        <Alert
                            severity="error"
                            action={
                                <Button
                                    color="inherit"
                                    size="small"
                                    onClick={() => fetchLoanProducts()}
                                >
                                    Retry
                                </Button>
                            }
                        >
                            {error}
                        </Alert>
                    </Box>

                ) : (

                    <>
                        <TableContainer sx={{ overflowX: "auto" }}>
                            <Table sx={{ minWidth: 950 }}>

                                <TableHead>
                                    <TableRow
                                        sx={{
                                            backgroundColor: "#f8fafc"
                                        }}
                                    >
                                        {[
                                            "Product Name",
                                            "Product Code",
                                            "Interest Rate (%)",
                                            "Min Amount",
                                            "Max Amount",
                                            "Status",
                                            "Actions"
                                        ].map((heading) => (
                                            <TableCell
                                                key={heading}
                                                sx={{
                                                    fontWeight: 700,
                                                    color: "#475569",
                                                    fontSize: "0.85rem",
                                                    py: 2,
                                                    whiteSpace: "nowrap"
                                                }}
                                            >
                                                {heading}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>

                                <TableBody>

                                    {products.length === 0 ? (

                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                align="center"
                                                sx={{
                                                    py: 6,
                                                    color: "#64748b"
                                                }}
                                            >
                                                No loan products found.
                                            </TableCell>
                                        </TableRow>

                                    ) : (

                                        products.map((product) => (

                                            <TableRow
                                                key={product.id}
                                                hover
                                                sx={{
                                                    "&:hover": {
                                                        backgroundColor: "#f8fafc"
                                                    },
                                                    "& td": {
                                                        borderBottom: "1px solid #edf0f5"
                                                    }
                                                }}
                                            >

                                                <TableCell
                                                    sx={{
                                                        fontWeight: 600,
                                                        color: "#172b4d"
                                                    }}
                                                >
                                                    {product.productName}
                                                </TableCell>

                                                <TableCell>
                                                    <Typography
                                                        sx={{
                                                            display: "inline-block",
                                                            backgroundColor: "#eff6ff",
                                                            color: "#2563eb",
                                                            px: 1.2,
                                                            py: 0.5,
                                                            borderRadius: 1.5,
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600
                                                        }}
                                                    >
                                                        {product.productCode}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    {product.interestRate}%
                                                </TableCell>

                                                <TableCell>
                                                    ₹{Number(
                                                        product.minLoanAmount
                                                    ).toLocaleString("en-IN")}
                                                </TableCell>

                                                <TableCell>
                                                    ₹{Number(
                                                        product.maxLoanAmount
                                                    ).toLocaleString("en-IN")}
                                                </TableCell>

                                                <TableCell>
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        onClick={() =>
                                                            handleStatusChange(product)
                                                        }
                                                        sx={{
                                                            borderRadius: 5,
                                                            textTransform: "none",
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                            boxShadow: "none",
                                                            backgroundColor: product.active
                                                                ? "#dcfce7"
                                                                : "#fee2e2",
                                                            color: product.active
                                                                ? "#15803d"
                                                                : "#b91c1c",
                                                            "&:hover": {
                                                                backgroundColor: product.active
                                                                    ? "#bbf7d0"
                                                                    : "#fecaca",
                                                                boxShadow: "none"
                                                            }
                                                        }}
                                                    >
                                                        {product.active
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </Button>
                                                </TableCell>

                                                <TableCell>
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            gap: 1
                                                        }}
                                                    >
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/loan-products/edit/${product.id}`
                                                                )
                                                            }
                                                            sx={{
                                                                minWidth: 65,
                                                                borderRadius: 1.5,
                                                                textTransform: "none"
                                                            }}
                                                        >
                                                            Edit
                                                        </Button>

                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            color="error"
                                                            onClick={() =>
                                                                handleDelete(product.id)
                                                            }
                                                            sx={{
                                                                minWidth: 70,
                                                                borderRadius: 1.5,
                                                                textTransform: "none"
                                                            }}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </Box>
                                                </TableCell>

                                            </TableRow>
                                        ))

                                    )}

                                </TableBody>
                            </Table>
                        </TableContainer>

                        {/* Pagination */}
                        {!isSearching && (
                            <TablePagination
                                component="div"
                                count={totalElements}
                                page={currentPage}
                                onPageChange={(event, newPage) =>
                                    setCurrentPage(newPage)
                                }
                                rowsPerPage={pageSize}
                                onRowsPerPageChange={(event) => {
                                    setPageSize(
                                        parseInt(event.target.value, 10)
                                    );
                                    setCurrentPage(0);
                                }}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                            />
                        )}
                    </>

                )}

            </Paper>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialog.open}
                onClose={() =>
                    setDeleteDialog({
                        open: false,
                        productId: null
                    })
                }
            >
                <DialogTitle>
                    Delete Loan Product?
                </DialogTitle>

                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this loan product?
                        This action cannot be undone.
                    </DialogContentText>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={() =>
                            setDeleteDialog({
                                open: false,
                                productId: null
                            })
                        }
                        color="inherit"
                    >
                        Cancel
                    </Button>

                    <Button
                        onClick={confirmDelete}
                        color="error"
                        variant="contained"
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Popup Notifications */}
            <Snackbar
                open={popup.open}
                autoHideDuration={4000}
                onClose={() =>
                    setPopup((prev) => ({
                        ...prev,
                        open: false
                    }))
                }
                anchorOrigin={{
                    vertical: "top",
                    horizontal: "right"
                }}
            >
                <Alert
                    severity={popup.severity}
                    variant="filled"
                    onClose={() =>
                        setPopup((prev) => ({
                            ...prev,
                            open: false
                        }))
                    }
                    sx={{ width: "100%" }}
                >
                    {popup.message}
                </Alert>
            </Snackbar>

        </Box>
    );
}

export default LoanProductList;
