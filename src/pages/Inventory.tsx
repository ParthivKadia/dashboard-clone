import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardTopbar from "@/components/dashboard/DashboardTopbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";

const BACKEND_URL = "https://cipher-quant.com/api";
const username = "sarah";

interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  imageUrl?: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
}

const getStatus = (stock: number): Product["status"] => {
  if (stock === 0) return "Out of Stock";
  if (stock <= 10) return "Low Stock";
  return "In Stock";
};

const statusStyles: Record<Product["status"], string> = {
  "In Stock": "bg-green-100 text-green-700",
  "Low Stock": "bg-yellow-100 text-yellow-700",
  "Out of Stock": "bg-red-100 text-red-700",
};

const Inventory = () => {
  const { toast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [form, setForm] = useState<any>({
    name: "",
    description: "",
    price: "",
    compareAtPrice: "",
    currency: "INR",
    imageUrl: "",
    images: "",
    category: "",
    stockCount: "",
    isFeatured: false,
    tags: "",
    slug: "",
  });

  /* ---------------- FETCH ALL PRODUCTS ---------------- */

  const fetchAllProducts = async () => {
    try {
      const res = await axios.get(
        `${BACKEND_URL}/v1/stores/${username}/products`,
        {
          params: {
            page: 1,
            pageSize: 12,
            category: "rings",
          },
        }
      );

      const formatted = res.data.products.map((p: any) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        price: p.price,
        stock: p.stockCount,
        imageUrl: p.imageUrl,
        status: getStatus(p.stockCount),
      }));

      setProducts(formatted);
    } catch (err) {
      console.error("Fetch products error:", err);
    }
  };

  useEffect(() => {
    fetchAllProducts();
  }, []);

  /* ---------------- GET PRODUCT BY SLUG ---------------- */

  const fetchProductBySlug = async (slug: string) => {
    try {
      const res = await axios.get(
        `${BACKEND_URL}/v1/stores/${username}/products/${slug}`
      );

      const p = res.data;

      setSelectedProduct(p);

      setForm({
        name: p.name,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        currency: p.currency,
        imageUrl: p.imageUrl,
        images: p.images?.join(","),
        category: p.category,
        stockCount: p.stockCount,
        isFeatured: p.isFeatured,
        tags: p.tags?.join(","),
        slug: p.slug,
      });
    } catch (err) {
      console.error(err);
    }
  };

  /* ---------------- CREATE PRODUCT ---------------- */

  const handleCreate = async () => {
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        compareAtPrice: Number(form.compareAtPrice),
        stockCount: Number(form.stockCount),
        inStock: Number(form.stockCount) > 0,
        images: form.images ? form.images.split(",") : [],
        tags: form.tags ? form.tags.split(",") : [],
      };

      await axios.post(
        `${BACKEND_URL}/v1/stores/${username}/products`,
        payload
      );

      toast({ title: "Product created" });

      setDialogOpen(false);
      fetchAllProducts();
    } catch (err) {
      toast({ title: "Create failed", variant: "destructive" });
    }
  };

  /* ---------------- UPDATE PRODUCT ---------------- */

  const handleUpdate = async () => {
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        compareAtPrice: Number(form.compareAtPrice),
        stockCount: Number(form.stockCount),
        inStock: Number(form.stockCount) > 0,
        images: form.images ? form.images.split(",") : [],
        tags: form.tags ? form.tags.split(",") : [],
      };

      await axios.put(
        `${BACKEND_URL}/v1/stores/${username}/products/${form.slug}`,
        payload
      );

      toast({ title: "Product updated" });

      setDialogOpen(false);
      fetchAllProducts();
    } catch (err) {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  /* ---------------- DELETE PRODUCT ---------------- */

  const deleteProduct = async (slug: string) => {
    try {
      await axios.delete(
        `${BACKEND_URL}/v1/stores/${username}/products/${slug}`
      );

      toast({ title: "Product deleted" });

      fetchAllProducts();
    } catch (err) {
      toast({ title: "Delete failed", variant: "destructive" });
    }
  };

  /* ---------------- FILTER ---------------- */

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const lowStock = products.filter((p) => p.status === "Low Stock").length;
  const outOfStock = products.filter((p) => p.status === "Out of Stock").length;

  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden lg:block">
        <DashboardSidebar />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopbar />

        <main className="flex-1 p-6 overflow-auto">

          {/* STATS */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-5 flex gap-4">
                <Package />
                <div>
                  <p>Total Products</p>
                  <p className="font-bold">{products.length}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex gap-4">
                <Package />
                <div>
                  <p>Total Stock</p>
                  <p className="font-bold">{totalStock}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex gap-4">
                <Package />
                <div>
                  <p>Low Stock</p>
                  <p className="font-bold">{lowStock}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex gap-4">
                <Package />
                <div>
                  <p>Out of Stock</p>
                  <p className="font-bold">{outOfStock}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* TABLE */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Products</CardTitle>

              <div className="flex gap-3">
                <Input
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <Button
                  onClick={() => {
                    setEditMode(false);
                    setDialogOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <Table>

                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={p.id}>

                      <TableCell className="flex items-center gap-3">
                        {p.imageUrl && (
                          <img
                            src={`https://cipher-quant.com/${p.imageUrl}`}
                            className="w-10 h-10 rounded object-cover"
                          />
                        )}
                        {p.name}
                      </TableCell>

                      <TableCell>{p.category}</TableCell>

                      <TableCell>₹{p.price}</TableCell>

                      <TableCell>{p.stock}</TableCell>

                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded text-xs ${statusStyles[p.status]}`}
                        >
                          {p.status}
                        </span>
                      </TableCell>

                      <TableCell className="flex gap-2">

                        <Button
                          size="sm"
                          onClick={() => {
                            fetchProductBySlug(p.slug);
                            setViewDialog(true);
                          }}
                        >
                          View
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            fetchProductBySlug(p.slug);
                            setEditMode(true);
                            setDialogOpen(true);
                          }}
                        >
                          Edit
                        </Button>

                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteProduct(p.slug)}
                        >
                          Delete
                        </Button>

                      </TableCell>

                    </TableRow>
                  ))}
                </TableBody>

              </Table>
            </CardContent>
          </Card>
        </main>
      </div>

      {/* CREATE / EDIT MODAL */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>

          <DialogHeader>
            <DialogTitle>
              {editMode ? "Edit Product" : "Add Product"}
            </DialogTitle>
            <DialogDescription>
              Fill product details
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3">

            <Input
              placeholder="Name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <Input
              placeholder="Price"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: e.target.value })
              }
            />

            <Input
              placeholder="Stock"
              value={form.stockCount}
              onChange={(e) =>
                setForm({ ...form, stockCount: e.target.value })
              }
            />

            <Input
              placeholder="Category"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            />

            <Input
              placeholder="Image URL"
              value={form.imageUrl}
              onChange={(e) =>
                setForm({ ...form, imageUrl: e.target.value })
              }
            />

          </div>

          <DialogFooter>

            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>

            <Button onClick={editMode ? handleUpdate : handleCreate}>
              {editMode ? "Update" : "Create"}
            </Button>

          </DialogFooter>

        </DialogContent>
      </Dialog>

      {/* VIEW PRODUCT */}
      <Dialog open={viewDialog} onOpenChange={setViewDialog}>
        <DialogContent>

          <DialogHeader>
            <DialogTitle>Product Details</DialogTitle>
          </DialogHeader>

          {selectedProduct && (
            <div className="space-y-3">

              <img
                src={`https://cipher-quant.com/${selectedProduct.imageUrl}`}
                className="w-full h-48 object-cover rounded"
              />

              <p><b>Name:</b> {selectedProduct.name}</p>
              <p><b>Price:</b> ₹{selectedProduct.price}</p>
              <p><b>Category:</b> {selectedProduct.category}</p>
              <p><b>Stock:</b> {selectedProduct.stockCount}</p>
              <p><b>Description:</b> {selectedProduct.description}</p>

            </div>
          )}

        </DialogContent>
      </Dialog>

    </div>
  );
};

export default Inventory;