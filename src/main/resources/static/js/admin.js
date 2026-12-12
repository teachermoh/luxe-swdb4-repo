
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const currentPage = document.body.dataset.adminPage || 'dashboard';

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'admin-toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 2600);
}

function renderShell() {

  const labels = {
    dashboard: ['Overview', 'Your store at a glance'],
    products: ['Products & inventory', 'Keep the edit fresh and ready'],
    orders: ['Orders', 'Review and move orders forward'],
    customers: ['Customers', 'The people behind every order'],
    categories: ['Categories', 'Shape how shoppers browse'],
    settings: ['Settings', 'Tune your store workspace']
  };

  // Active navigation
  $$('[data-page]').forEach((link) => {
    link.classList.toggle('active', link.dataset.page === currentPage);
  });

  // Dynamic page title and subtitle
  const pageTitle = $('.admin-page-title');
  const pageSubtitle = $('#admin-topbar p');

  if (labels[currentPage]) {
    if (pageTitle) pageTitle.textContent = labels[currentPage][0];
    if (pageSubtitle) pageSubtitle.textContent = labels[currentPage][1];
  }

  // Sidebar toggle
  $('#admin-menu-toggle')?.addEventListener('click', () => {
    $('#admin-sidebar')?.classList.toggle('open');
  });

  // Quick Add button
  $('#quick-add-button')?.addEventListener('click', () => {

    if (currentPage === 'products') {
      $('#product-modal-trigger')?.click();
    } else {
      window.location.href = 'products.html#new-product';
    }

  });

}

function rowMatches(row, query, category = 'All') {
  const text = `${row.dataset.name || ''} ${row.dataset.sku || ''} ${row.dataset.email || ''}`.toLowerCase();
  return (!query || text.includes(query)) && (category === 'All' || row.dataset.category === category);
}

function initProducts() {
  const search = $('#product-search');
  const category = $('#product-category');
  const body = $('#products-table-body');

  if (!body) return;

  const filterRows = () => {
    const query = (search?.value || '').trim().toLowerCase();
    const selectedCategory = category?.value || 'All';

    $$('#products-table-body tr[data-name]').forEach((row) => {
      row.hidden = !rowMatches(row, query, selectedCategory);
    });
  };

  search?.addEventListener('input', filterRows);
  category?.addEventListener('change', filterRows);

  $$('.product-edit').forEach((button) => button.addEventListener('click', () => {
    const row = button.closest('tr');
    const stock = row?.querySelector('[data-stock]');

    if (!row || !stock) return;

    const nextStock = window.prompt(
      `Update stock for ${row.dataset.name}`,
      stock.dataset.stock || stock.textContent.trim()
    );

    if (nextStock === null || Number.isNaN(Number(nextStock))) return;

    stock.dataset.stock = String(Math.max(0, Number(nextStock)));
    stock.textContent = `${stock.dataset.stock} in stock`;

    showToast('Inventory updated in the current page.');
  }));

  $('#product-form')?.addEventListener('submit', (event) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') || 'New product');
    const categoryValue = String(form.get('category') || 'Uncategorized');
    const price = Number(form.get('price') || 0).toFixed(2);
    const stockValue = String(Number(form.get('stock') || 0));
    const image = String(form.get('image') || 'assets/cosmetics-cream.jpg');

    const row = document.createElement('tr');

    row.dataset.name = name;
    row.dataset.category = categoryValue;
    row.dataset.sku = 'NEW';

    row.innerHTML = `<td><div class="table-product"><img src="${image}" alt=""><div><strong>${name}</strong><small>NEW</small></div></div></td><td>${categoryValue}</td><td>$${price}</td><td><span class="status-pill active">Active</span></td><td><span class="status-pill ${Number(stockValue) < 10 ? 'pending' : 'active'}" data-stock="${stockValue}">${stockValue} in stock</span></td><td><button class="icon-btn product-edit" type="button" title="Edit product"><i class="bi bi-pencil"></i></button></td>`;

    body.prepend(row);

    row.querySelector('.product-edit').addEventListener('click', () => {
      showToast('Edit this row through your controller-backed form.');
    });

    bootstrap.Modal.getInstance($('#product-modal'))?.hide();

    event.currentTarget.reset();

    showToast('Product row added to the page. Submit it to your backend to persist it.');
  });

  if (window.location.hash === '#new-product') {
    bootstrap.Modal.getOrCreateInstance($('#product-modal'))?.show();
  }

  filterRows();
}

function initOrders() {
  const filter = $('#order-status');

  const rows = () => $$('#orders-table-body tr[data-status]');

  const applyFilter = () => {
    const status = (filter?.value || 'All').toLowerCase();

    rows().forEach((row) => {
      row.hidden = status !== 'all' && row.dataset.status !== status;
    });
  };

  filter?.addEventListener('change', applyFilter);

  $$('.order-status-select').forEach((select) => select.addEventListener('change', () => {
    const row = select.closest('tr');

    row.dataset.status = select.value;

    showToast('Order status changed on the current page. Persist it through your controller.');

    applyFilter();
  }));

  applyFilter();
}

function initCustomers() {
  const search = $('#customer-search');

  const filterRows = () => {
    const query = (search?.value || '').trim().toLowerCase();

    $$('#customers-table-body tr[data-name]').forEach((row) => {
      row.hidden = !rowMatches(row, query);
    });
  };

  search?.addEventListener('input', filterRows);

  filterRows();
}


function initCategories() {
  const modalElement = $('#category-modal', document);

  modalElement.addEventListener('click', function (event) {

    const option = event.target.closest('.icon-option');

    if (!option) return;

    // Get selected values
    const icon = option.dataset.icon;
    const name = option.dataset.name;

    // Update dropdown preview
    $('#iconPreview', modalElement).className = `bi ${icon} me-2`;
    $('#iconSelectedText', modalElement).textContent = name;

    // Fill text fields below dropdown
    $('#category-name', modalElement).value = name;
    $('#category-icon', modalElement).value = icon;

    // Trigger input event for automatic slug generation
    $('#category-name', modalElement).dispatchEvent(
      new Event('input', { bubbles: true })
    );
  });

  const nameInput = $('#category-name', modalElement);
  const slugInput = $('#category-slug', modalElement);

  // Automatically generate slug from category name
  nameInput.addEventListener('input', function () {

    slugInput.value = this.value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  });
}




function initSettings() {
  $('#settings-form')?.addEventListener('submit', (event) => {
    event.preventDefault();

    showToast('Settings submitted. Handle persistence in your Spring Boot controller.');
  });
}

function initAdmin() {
  renderShell();
  initProducts();
  initOrders();
  initCustomers();
  initCategories();
  initSettings();
}

document.addEventListener('DOMContentLoaded', initAdmin);

// // ICON SET To show
// document.querySelectorAll('.icon-option').forEach(option => {

//   option.addEventListener('click', function () {

//     const icon = this.dataset.icon;
//     const name = this.dataset.name;

//     // Save selected icon
//     document.getElementById('categoryIcon').value = icon;

//     // Update preview
//     document.getElementById('iconPreview').className = `bi ${icon} me-2`;

//     // Update selected text
//     document.getElementById('iconSelectedText').textContent = name;

//   });

// });
// show selected icon name in textbox 

// SELECT CATEGORY FROM DROPDOWN
