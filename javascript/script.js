let invoices = JSON.parse(localStorage.getItem('invoices')) || [];
    updateDashboard();

    function showInvoiceForm() {
      document.getElementById('invoiceForm').classList.remove('hidden');
      document.getElementById('invoiceOutput').classList.add('hidden');
    }
    function cancelInvoice() {
      document.getElementById('invoiceForm').classList.add('hidden');
    }
    function backToForm() {
      document.getElementById('invoiceOutput').classList.add('hidden');
      document.getElementById('invoiceForm').classList.remove('hidden');
    }

    function addProduct() {
      const tbody = document.querySelector('#productTable tbody');
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><input type="text" class="product"></td>
        <td><input type="number" class="qty" value="1" onchange="updateTotals()"></td>
        <td><input type="number" class="price" value="0" onchange="updateTotals()"></td>
        <td><input type="number" class="gst" value="0" onchange="updateTotals()"></td>
        <td class="lineTotal">0</td>
        <td><button class="btn-danger action" onclick="removeRow(this)">X</button></td>
      `;
      tbody.appendChild(row);
    }
    function removeRow(btn) { btn.parentElement.parentElement.remove(); updateTotals(); }
    function updateTotals() {
      let subTotal = 0, totalGST = 0, grandTotal = 0;
      document.querySelectorAll('#productTable tbody tr').forEach(row => {
        const qty = parseFloat(row.querySelector('.qty').value) || 0;
        const price = parseFloat(row.querySelector('.price').value) || 0;
        const gst = parseFloat(row.querySelector('.gst').value) || 0;
        const total = qty * price;
        const gstAmount = total * (gst / 100);
        const lineTotal = total + gstAmount;
        row.querySelector('.lineTotal').innerText = lineTotal.toFixed(2);
        subTotal += total; totalGST += gstAmount; grandTotal += lineTotal;
      });
      document.getElementById('subTotal').innerText = subTotal.toFixed(2);
      document.getElementById('totalGST').innerText = totalGST.toFixed(2);
      document.getElementById('grandTotal').innerText = grandTotal.toFixed(2);
    }
    function generateInvoice() {
      const customer = {
        name: document.getElementById('custName').value,
        phone: document.getElementById('custPhone').value,
        email: document.getElementById('custEmail').value,
        place: document.getElementById('custPlace').value,
        date: document.getElementById('invDate').value
      };
      const products = [];
      document.querySelectorAll('#productTable tbody tr').forEach(row => {
        products.push({
          product: row.querySelector('.product').value,
          qty: row.querySelector('.qty').value,
          price: row.querySelector('.price').value,
          gst: row.querySelector('.gst').value,
          total: row.querySelector('.lineTotal').innerText
        });
      });
      const invoice = {
        customer,
        products,
        subTotal: document.getElementById('subTotal').innerText,
        totalGST: document.getElementById('totalGST').innerText,
        grandTotal: document.getElementById('grandTotal').innerText
      };
      invoices.push(invoice);
      localStorage.setItem('invoices', JSON.stringify(invoices));
      updateDashboard();

      let output = `<p><b>Name:</b> ${customer.name}</p>
                    <p><b>Phone:</b> ${customer.phone}</p>
                    <p><b>Email:</b> ${customer.email}</p>
                    <p><b>Place:</b> ${customer.place}</p>
                    <p><b>Date:</b> ${customer.date}</p>`;
      output += `<table><tr><th>Product</th><th>Qty</th><th>Price</th><th>GST%</th><th>Total</th></tr>`;
      products.forEach(p => { output += `<tr><td>${p.product}</td><td>${p.qty}</td><td>${p.price}</td><td>${p.gst}</td><td>${p.total}</td></tr>`; });
      output += `</table>`;
      output += `<p>Subtotal: ₹${invoice.subTotal}</p>`;
      output += `<p>Total GST: ₹${invoice.totalGST}</p>`;
      output += `<h3>Grand Total: ₹${invoice.grandTotal}</h3>`;
      document.getElementById('invoiceContent').innerHTML = output;

      document.getElementById('invoiceForm').classList.add('hidden');
      document.getElementById('invoiceOutput').classList.remove('hidden');
    }
    function downloadPDF() {
      const element = document.getElementById('invoiceContent');
      html2pdf().from(element).save('invoice.pdf');
    }
    function updateDashboard() {
      document.getElementById('totalInvoices').innerText = invoices.length;
      let total = invoices.reduce((sum, inv) => sum + parseFloat(inv.grandTotal), 0);
      document.getElementById('totalAmount').innerText = total.toFixed(2);
    }