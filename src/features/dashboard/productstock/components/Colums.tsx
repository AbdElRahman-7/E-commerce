import { GridColDef } from "@mui/x-data-grid";
import { Avatar } from "@mui/material";
import ProductActions from "./ProductActions";
import ProductColors from "./productColors";
import type { CatalogProduct } from "@/features/admin/products/constants/catalog";

type ColumnHandlers = {
  onEdit: (product: CatalogProduct) => void;
  onDelete: (product: CatalogProduct) => void;
};


export const getColumns = ({
  onEdit,
  onDelete,
}: ColumnHandlers): GridColDef<CatalogProduct>[] => [
  {
    field: "img",
    headerName: "Image",
    width: 100,
    sortable: false,
    renderCell: (params) => (
      <Avatar
        src={params.row.img}
        alt={params.row.name}
        variant="rounded"
      />
    ),
  },

  {
    field: "name",
    headerName: "Product Name",
    flex: 1,
    minWidth: 180,
  },

  {
    field: "type",
    headerName: "Type",
    width: 150,
  },

  {
    field: "price",
    headerName: "Price",
    width: 120,
    renderCell: (params) => `$${params.value}`,
  },

  {
    field: "stock",
    headerName: "Stock",
    width: 100,
  },

  {
    field: "colors",
    headerName: "Available Color",
    width: 180,
    sortable: false,
    renderCell: (params) => (
      <ProductColors
        colors={params.row.colorCode ? [params.row.colorCode] : []}
      />
    ),
  },

  {
    field: "actions",
    headerName: "Action",
    width: 140,
    sortable: false,
    renderCell: (params) => (
      <ProductActions
        name={params.row.name}
        onEdit={() => onEdit(params.row)}
        onDelete={() => onDelete(params.row)}
      />
    ),
  },
];