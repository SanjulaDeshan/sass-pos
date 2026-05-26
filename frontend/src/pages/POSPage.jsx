import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { productAPI, customerAPI, orderAPI, storeAPI, billingAPI, categoryAPI } from '../lib/api';
import { useToast } from '../components/ui/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Search, Plus, Minus, Trash2, CreditCard, DollarSign, Smartphone, Loader2 } from 'lucide-react';

export default function POSPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customers, setCustomers] = useState([]);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentType, setPaymentType] = useState('CASH');
  const [loading, setLoading] = useState(true);
  const [amountTendered, setAmountTendered] = useState('');
  const [transactionComplete, setTransactionComplete] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [receiptData, setReceiptData] = useState(null);

  const handlePrint = (dataToPrint) => {
    setReceiptData(dataToPrint);
    setTimeout(() => {
      const receiptElement = document.getElementById('printable-receipt');
      if (!receiptElement) return;

      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      document.body.appendChild(iframe);
      
      const pri = iframe.contentWindow;
      pri.document.open();
      pri.document.write(`
        <html>
          <head>
            <title>Receipt</title>
            <style>
              @page { margin: 0; }
              body { 
                margin: 0; 
                padding: 10px; 
                width: 75mm; 
                font-family: monospace; 
                font-size: 12px; 
                color: black; 
              }
              table { width: 100%; border-collapse: collapse; text-align: left; font-size: 12px; }
              .text-center { text-align: center; }
              .text-right { text-align: right; }
              .flex { display: flex; }
              .justify-between { justify-content: space-between; }
              .font-bold { font-weight: bold; }
              .border-t { border-top: 1px dashed black; }
              .border-b { border-bottom: 1px dashed black; }
              .py-2 { padding-top: 8px; padding-bottom: 8px; }
              .py-1 { padding-top: 4px; padding-bottom: 4px; }
              .mb-4 { margin-bottom: 16px; }
              .mb-2 { margin-bottom: 8px; }
              .mt-6 { margin-top: 24px; }
              .mt-2 { margin-top: 8px; }
              .space-y-1 > * + * { margin-top: 4px; }
              .truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 35mm; display: inline-block;}
            </style>
          </head>
          <body>
            ${receiptElement.innerHTML}
          </body>
        </html>
      `);
      pri.document.close();
      
      // Wait for content to load before printing
      setTimeout(() => {
        pri.focus();
        pri.print();
        // Cleanup after print dialog closes
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1000);
      }, 100);

    }, 100);
  };

  useEffect(() => {
    loadStoreAndProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchQuery, selectedCategory, products]);

  const loadStoreAndProducts = async () => {
    try {
      setLoading(true);
      let storeData;
      try {
        if (user?.role === 'ROLE_OWNER') {
          const response = await storeAPI.getByAdmin();
          storeData = response.data;
        } else {
          const response = await storeAPI.getByEmployee();
          storeData = response.data;
        }
      } catch (error) {
        if (error.response?.status === 400 || error.response?.status === 404) {
          setStore(null);
          setProducts([]);
          setFilteredProducts([]);
          setCategories([]);
          return;
        }
        throw error;
      }
      setStore(storeData);

      if (storeData?.id) {
        const [productsResponse, categoriesResponse] = await Promise.all([
          productAPI.getByStore(storeData.id),
          categoryAPI.getByStore(storeData.id).catch(() => ({ data: [] })),
        ]);
        setProducts(productsResponse.data || []);
        setFilteredProducts(productsResponse.data || []);
        setCategories(categoriesResponse.data || []);
      }
    } catch (error) {
      console.error('Error loading store/products:', error);
      toast({
        title: "Error",
        description: "Failed to load products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category?.id === parseInt(selectedCategory));
    }

    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.product.id === product.id);

    if (existingItem) {
      setCart(cart.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        product,
        quantity: 1,
        price: product.sellingPrice || product.mrp || 0,
      }]);
    }
  };

  const updateCartQuantity = (productId, delta) => {
    setCart(cart.map(item => {
      if (item.product.id === productId) {
        const newQuantity = item.quantity + delta;
        if (newQuantity <= 0) return null;
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(Boolean));
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast({
        title: "Error",
        description: "Cart is empty",
        variant: "destructive",
      });
      return;
    }
    setPaymentDialogOpen(true);
  };

  const processPayment = async () => {
    try {
      const totalAmount = getTotal();
      const orderData = {
        storeId: store.id,
        customerId: selectedCustomer?.id || null,
        cashier: {
          id: user.id,
        },
        paymentType: paymentType,
        totalAmount: totalAmount,
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity,
          price: item.price,
        })),
      };

      // Note: For CARD payments, Stripe integration would be handled here
      // For now, we'll create the order with the payment type
      // Full Stripe integration can be added later with proper payment confirmation flow

      const response = await orderAPI.create(orderData);

      toast({
        title: "Success",
        description: "Order created successfully!",
      });

      setLastOrder({
        ...orderData,
        id: response.data?.id || 'N/A',
        cartDetails: [...cart],
        storeDetails: store,
        amountTendered: parseFloat(amountTendered) || totalAmount,
        changeDue: paymentType === 'CASH' ? ((parseFloat(amountTendered) || totalAmount) - totalAmount) : 0,
        paymentType: paymentType
      });

      // Clear cart
      setCart([]);
      setSelectedCustomer(null);
      setTransactionComplete(true);

      // Reload products to update inventory
      loadStoreAndProducts();
    } catch (error) {
      console.error('Error creating order:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to create order",
        variant: "destructive",
      });
    }
  };

  const searchCustomers = async (query) => {
    if (query.length < 2) {
      setCustomers([]);
      return;
    }
    try {
      const response = await customerAPI.search(query);
      setCustomers(response.data || []);
    } catch (error) {
      console.error('Error searching customers:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">POS</h1>
        <div className="mt-2 p-4 rounded-lg border border-dashed border-emerald-500/20 bg-emerald-500/10">
          <p className="text-sm text-emerald-200">
            You don&apos;t have a store yet. Create a store in{' '}
            <a href="/store-settings" className="font-medium text-emerald-400 hover:underline hover:text-emerald-300">
              Store Settings
            </a>{' '}
            before processing sales.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-8rem)]">
      {/* Product Selection */}
      <div className="lg:col-span-2 flex flex-col space-y-4">
        <Card className="bg-card/40 backdrop-blur-2xl border-white/10 rounded-3xl shadow-xl overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-white/5">
            <CardTitle className="text-2xl">Products</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 bg-background/50 backdrop-blur-sm border-white/10"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[200px] h-11 bg-background/50 backdrop-blur-sm border-white/10">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id.toString()}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[500px] overflow-y-auto pr-2 pb-4">
              {filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="relative p-4 rounded-2xl text-left transition-all duration-300 bg-white/5 border border-white/10 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1 group overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative z-10">
                    <div className="font-semibold text-base mb-1 text-foreground line-clamp-2">{product.name}</div>
                    <div className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400">
                      ${product.sellingPrice || product.mrp || 0}
                    </div>
                    {product.sku && (
                      <div className="text-xs text-muted-foreground mt-2 px-2 py-1 bg-white/5 rounded-md inline-block">SKU: {product.sku}</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cart */}
      <div className="flex flex-col space-y-4">
        <Card className="flex-1 flex flex-col bg-card/60 backdrop-blur-2xl border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 bg-white/5">
            <CardTitle className="text-xl">Current Cart</CardTitle>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handlePrint({
                isProforma: true,
                cartDetails: [...cart],
                storeDetails: store,
                totalAmount: getTotal()
              })} 
              disabled={cart.length === 0}
            >
              Print Bill
            </Button>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            {/* Customer Selection */}
            <div className="mb-4 space-y-2">
              <label className="text-sm font-medium">Customer (Optional)</label>
              <div className="relative">
                <Input
                  placeholder="Search customer..."
                  value={customerSearch}
                  onChange={(e) => {
                    setCustomerSearch(e.target.value);
                    searchCustomers(e.target.value);
                  }}
                />
                {customers.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-40 overflow-y-auto">
                    {customers.map((customer) => (
                      <button
                        key={customer.id}
                        onClick={() => {
                          setSelectedCustomer(customer);
                          setCustomerSearch(customer.fullName);
                          setCustomers([]);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-gray-100"
                      >
                        {customer.fullName} - {customer.email || customer.phone}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {selectedCustomer && (
                <div className="text-sm text-muted-foreground">
                  Selected: {selectedCustomer.fullName}
                </div>
              )}
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto space-y-2 mb-4">
              {cart.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Cart is empty
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between p-3 border border-white/5 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex-1">
                      <div className="font-medium text-sm text-foreground">{item.product.name}</div>
                      <div className="text-xs text-primary font-medium mt-0.5">
                        ${item.price} × {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateCartQuantity(item.product.id, -1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm w-8 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateCartQuantity(item.product.id, 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => removeFromCart(item.product.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Total */}
            <div className="border-t border-white/10 pt-4 space-y-4 bg-white/5 p-4 rounded-2xl mb-4 mx-4">
              <div className="flex justify-between items-center text-xl font-bold">
                <span className="text-muted-foreground">Total:</span>
                <span className="text-3xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400">
                  ${getTotal().toFixed(2)}
                </span>
              </div>
              <Button
                className="w-full h-12 text-lg rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
                onClick={handleCheckout}
                disabled={cart.length === 0}
              >
                Checkout
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={(open) => {
        if (!open) {
           setPaymentDialogOpen(false);
           setTransactionComplete(false);
           setAmountTendered('');
        }
      }}>
        <DialogContent>
          {!transactionComplete ? (
            <>
              <DialogHeader>
                <DialogTitle>Complete Payment</DialogTitle>
                <DialogDescription>Select payment method to process the order</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Button 
                    variant={paymentType === 'CASH' ? 'default' : 'outline'} 
                    className="flex-1" 
                    onClick={() => setPaymentType('CASH')}
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Cash
                  </Button>
                  <Button 
                    variant={paymentType === 'CARD' ? 'default' : 'outline'} 
                    className="flex-1" 
                    onClick={() => { setPaymentType('CARD'); setAmountTendered(''); }}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Card
                  </Button>
                </div>

                <div className="p-4 bg-muted/50 dark:bg-white/5 rounded-2xl space-y-2 border border-border">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Amount:</span>
                    <span>${getTotal().toFixed(2)}</span>
                  </div>
                  
                  {paymentType === 'CASH' ? (
                    <>
                      <div className="flex items-center justify-between pt-2">
                        <span>Cash Tendered:</span>
                        <div className="relative w-32">
                          <DollarSign className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            type="number"
                            placeholder="0.00"
                            value={amountTendered}
                            onChange={(e) => setAmountTendered(e.target.value)}
                            className="pl-8 text-right"
                          />
                        </div>
                      </div>
                      {parseFloat(amountTendered) > 0 && (
                        <div className="flex justify-between text-lg font-bold text-emerald-600 pt-2 border-t">
                          <span>Change Due:</span>
                          <span>${(parseFloat(amountTendered) - getTotal()).toFixed(2)}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="pt-2 text-center text-sm text-muted-foreground">
                      Ready to process card payment.
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={processPayment} 
                  disabled={paymentType === 'CASH' && (parseFloat(amountTendered) < getTotal() || !amountTendered)}
                >
                  Process Payment
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-emerald-600">Transaction Complete!</DialogTitle>
                <DialogDescription>Order has been processed successfully.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-center py-4">
                {paymentType === 'CASH' ? (
                  <>
                    <div className="text-4xl font-bold mb-2 text-emerald-600">
                      ${lastOrder?.changeDue?.toFixed(2)}
                    </div>
                    <div className="text-muted-foreground">Change to return</div>
                  </>
                ) : (
                  <div className="text-4xl font-bold mb-2 text-emerald-600 flex items-center justify-center">
                    <CreditCard className="mr-2 h-8 w-8" /> Paid via Card
                  </div>
                )}
              </div>
              <DialogFooter className="sm:justify-between">
                <Button variant="outline" onClick={() => {
                  setPaymentDialogOpen(false);
                  setTransactionComplete(false);
                  setAmountTendered('');
                }}>
                  New Sale
                </Button>
                <Button onClick={() => handlePrint({
                    isProforma: false,
                    cartDetails: lastOrder.cartDetails,
                    storeDetails: lastOrder.storeDetails,
                    totalAmount: lastOrder.totalAmount,
                    amountTendered: lastOrder.amountTendered,
                    changeDue: lastOrder.changeDue,
                    paymentType: lastOrder.paymentType,
                    orderId: lastOrder.id
                })}>
                  Print Receipt
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Hidden Printable Receipt */}
      {receiptData && (
        <div id="printable-receipt" className="hidden">
          <div className="text-center mb-4">
            <h2 className="font-bold text-lg">{receiptData.storeDetails?.brand || "Store"}</h2>
            <div>{receiptData.storeDetails?.contact?.address}</div>
            <div>{receiptData.storeDetails?.contact?.phone}</div>
            <div className="mt-2 font-bold">{receiptData.isProforma ? "*** PROFORMA BILL ***" : "*** RECEIPT ***"}</div>
            {!receiptData.isProforma && <div className="text-sm">Order ID: {receiptData.orderId}</div>}
            <div className="text-sm">{new Date().toLocaleString()}</div>
          </div>
          <div className="border-t border-b border-dashed border-black py-2 mb-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th>Item</th>
                  <th className="text-center">Qty</th>
                  <th className="text-right">Price</th>
                </tr>
              </thead>
              <tbody>
                {receiptData.cartDetails?.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-1 max-w-[40mm] truncate pr-1">{item.product.name}</td>
                    <td className="py-1 text-center">{item.quantity}</td>
                    <td className="py-1 text-right">${(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-1 text-sm font-bold">
            <div className="flex justify-between">
              <span>TOTAL</span>
              <span>${receiptData.totalAmount?.toFixed(2)}</span>
            </div>
            {!receiptData.isProforma && (
              <>
                <div className="flex justify-between font-normal mt-2">
                  <span>PAYMENT METHOD</span>
                  <span>{receiptData.paymentType}</span>
                </div>
                {receiptData.paymentType === 'CASH' && (
                  <>
                    <div className="flex justify-between font-normal">
                      <span>CASH TENDERED</span>
                      <span>${receiptData.amountTendered?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>CHANGE DUE</span>
                      <span>${receiptData.changeDue?.toFixed(2)}</span>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
          <div className="text-center mt-6 text-sm">
            Thank you for shopping with us!
          </div>
        </div>
      )}
    </div>
  );
}
