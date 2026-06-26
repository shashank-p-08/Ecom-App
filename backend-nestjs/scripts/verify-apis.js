const baseUrl = 'http://localhost:5000/api';

async function request(path, options = {}) {
  const url = `${baseUrl}${path}`;
  const res = await fetch(url, options);
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, body, headers: Object.fromEntries(res.headers.entries()) };
}

async function main() {
  const now = Date.now();
  const registerEmail = `test${now}@example.com`;
  const registerPassword = 'password123';

  console.log('Public: GET /categories');
  console.log(await request('/categories'));

  console.log('Public: GET /products');
  const productsRes = await request('/products');
  const productsList = Array.isArray(productsRes.body) ? productsRes.body : (productsRes.body && Array.isArray(productsRes.body.data) ? productsRes.body.data : null);
  console.log({ status: productsRes.status, sample: productsList ? productsList.slice(0, 1) : productsRes.body });

  if (!productsList || productsList.length === 0) {
    throw new Error('No products returned');
  }

  const firstProduct = productsList[0];
  console.log('Public: GET /products/' + firstProduct.id);
  console.log(await request(`/products/${firstProduct.id}`));

  const category = firstProduct.category || 'All';
  console.log('Public: GET /products/category/' + encodeURIComponent(category));
  console.log(await request(`/products/category/${encodeURIComponent(category)}`));

  console.log('Auth: POST /auth/register');
  const registerRes = await request('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'API Tester', email: registerEmail, password: registerPassword }),
  });
  console.log(registerRes);
  if (registerRes.status !== 201 && registerRes.status !== 200) {
    throw new Error('Register failed');
  }
  const token = registerRes.body.access_token || registerRes.body.token;
  if (!token) throw new Error('No token from register');

  console.log('Auth: POST /auth/login');
  const loginRes = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: registerEmail, password: registerPassword }),
  });
  console.log(loginRes);
  if (loginRes.status !== 201 && loginRes.status !== 200) throw new Error('Login failed');

  const authToken = loginRes.body.access_token || loginRes.body.token;
  const authHeader = { Authorization: `Bearer ${authToken}` };

  console.log('Protected: GET /profile');
  console.log(await request('/profile', { headers: authHeader }));

  console.log('Protected: PUT /profile');
  console.log(await request('/profile', {
    method: 'PUT',
    headers: { ...authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Updated Tester', email: registerEmail }),
  }));

  console.log('Protected: GET /cart');
  console.log(await request('/cart', { headers: authHeader }));

  console.log('Protected: POST /cart');
  const addCartRes = await request('/cart', {
    method: 'POST',
    headers: { ...authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_id: firstProduct.id, quantity: 1 }),
  });
  console.log(addCartRes);
  const cartItemId = addCartRes.body?.id;

  console.log('Protected: PUT /cart/:id');
  if (cartItemId) {
    console.log(await request(`/cart/${cartItemId}`, {
      method: 'PUT',
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: 2 }),
    }));
  }

  console.log('Protected: DELETE /cart/:id');
  if (cartItemId) {
    console.log(await request(`/cart/${cartItemId}`, {
      method: 'DELETE',
      headers: authHeader,
    }));
  }

  console.log('Protected: GET /wishlist');
  console.log(await request('/wishlist', { headers: authHeader }));

  console.log('Protected: POST /wishlist');
  const addWishlistRes = await request('/wishlist', {
    method: 'POST',
    headers: { ...authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_id: firstProduct.id }),
  });
  console.log(addWishlistRes);
  const wishlistItemId = addWishlistRes.body?.id;

  console.log('Protected: DELETE /wishlist/:id');
  if (wishlistItemId) {
    console.log(await request(`/wishlist/${wishlistItemId}`, {
      method: 'DELETE',
      headers: authHeader,
    }));
  }

  console.log('Protected: GET /addresses');
  console.log(await request('/addresses', { headers: authHeader }));

  console.log('Protected: POST /addresses');
  const addressRes = await request('/addresses', {
    method: 'POST',
    headers: { ...authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({ label: 'Home', address: '123 Test St', is_default: true }),
  });
  console.log(addressRes);
  const addressId = addressRes.body?.id;

  if (addressId) {
    console.log('Protected: PUT /addresses/:id');
    console.log(await request(`/addresses/${addressId}`, {
      method: 'PUT',
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'Home Updated' }),
    }));

    console.log('Protected: DELETE /addresses/:id');
    console.log(await request(`/addresses/${addressId}`, {
      method: 'DELETE',
      headers: authHeader,
    }));
  }

  console.log('Protected: GET /payment-methods');
  console.log(await request('/payment-methods', { headers: authHeader }));

  console.log('Protected: POST /payment-methods');
  const paymentRes = await request('/payment-methods', {
    method: 'POST',
    headers: { ...authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'card', brand: 'Visa', last4: '4242', is_default: true }),
  });
  console.log(paymentRes);
  const paymentId = paymentRes.body?.id;

  if (paymentId) {
    console.log('Protected: DELETE /payment-methods/:id');
    console.log(await request(`/payment-methods/${paymentId}`, {
      method: 'DELETE',
      headers: authHeader,
    }));
  }

  console.log('Protected: GET /orders');
  console.log(await request('/orders', { headers: authHeader }));

  console.log('Protected: POST /orders');
  const orderRes = await request('/orders', {
    method: 'POST',
    headers: { ...authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: [{ product_id: firstProduct.id, quantity: 1, price: Number(firstProduct.price) }],
      total: Number(firstProduct.price),
      shipping_address: '123 Test St',
      payment_method: 'card',
    }),
  });
  console.log(orderRes);
  const orderId = orderRes.body?.id;
  const orderItemIds = Array.isArray(orderRes.body?.items) ? orderRes.body.items.map((item) => item.id).filter(Boolean) : [];

  if (orderId) {
    console.log('Protected: DELETE /orders/:id');
    console.log(await request(`/orders/${orderId}`, {
      method: 'DELETE',
      headers: authHeader,
    }));
  }

  console.log('Protected: GET /returns');
  console.log(await request('/returns', { headers: authHeader }));

  if (orderId && orderItemIds.length) {
    console.log('Protected: POST /returns');
    console.log(await request('/returns', {
      method: 'POST',
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: orderId, reason: 'Test return', item_ids: orderItemIds }),
    }));
  }

  console.log('Protected: GET /stripe/config');
  console.log(await request('/stripe/config', { headers: authHeader }));

  console.log('Protected: POST /create-payment-intent');
  console.log(await request('/create-payment-intent', {
    method: 'POST',
    headers: { ...authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: 5000 }),
  }));

  console.log('Protected: POST /auth/google');
  console.log(await request('/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Google Tester', email: `google${now}@example.com`, googleId: `google-${now}` }),
  }));
}

main().catch((err) => {
  console.error('ERROR', err);
  process.exit(1);
});
