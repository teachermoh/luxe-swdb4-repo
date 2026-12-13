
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
    const modal = $('#product-modal');
    if (currentPage === 'products') {
      $('#product-modal-trigger')?.click();
    } else {
      // window.location.href = 'products.html#new-product';
      bootstrap.Modal.getOrCreateInstance(modal).show();
    }
    const productForm = $('#product-form');
    productForm.querySelector('[name="id"]').value = '0';
    initProducts();

  });

}

function rowMatches(row, query, category = 'All') {
  const text = `${row.dataset.name || ''} ${row.dataset.sku || ''} ${row.dataset.email || ''}`.toLowerCase();
  return (!query || text.includes(query)) && (category === 'All' || row.dataset.category === category);
}


//change code to filter and count products correctly
// function initProducts() {
//   const search = $('#product-search');
//   const category = $('#product-category');
//   const body = $('#products-table-body');
//   const count = $('#product-count');

//   if (!body) return;

//   const filterRows = () => {
//     const query = (search?.value || '').trim().toLowerCase();
//     const selectedCategory = category?.value || 'All';

//     let visibleCount = 0;

//     $$('#products-table-body tr[data-name]').forEach((row) => {
//       const matches = rowMatches(row, query, selectedCategory);

//       row.hidden = !matches;

//       if (matches) {
//         visibleCount++;
//       }
//     });

//     if (count) {
//       count.textContent = visibleCount;
//     }
//   };

//   search?.addEventListener('input', filterRows);
//   category?.addEventListener('change', filterRows);

//   const productForm = $('#product-form');
//   $$('.product-edit').forEach((button) => {
//     button.addEventListener('click', () => {
//       const row = button.closest('tr');
//       // Get data from Edit button
//       const data = button.dataset;
//       console.log(data)
//       const stock = row?.querySelector('[data-stock]');

//       if (!row || !stock) return;

//       const modal = $('#product-modal');

//       if (modal && window.bootstrap) {
//         bootstrap.Modal.getOrCreateInstance(modal).show();
//       }

//       const modalTitle = $('#product-modal-title');
//       const submitBtn = $('#product-submit-btn');
//       // Change modal title
//       modalTitle.textContent = 'Edit Product';
//       submitBtn.textContent = 'Update Product';

//       // Fill form fields
//       productForm.querySelector('[name="id"]').value = data.id;
//       productForm.querySelector('[name="name"]').value = data.name;
//       productForm.querySelector('[name="category"]').value = data.category;
//       productForm.querySelector('[name="price"]').value = data.price;
//       productForm.querySelector('[name="openingStock"]').value = data.openingStock;
//       productForm.querySelector('[name="currentStock"]').value = data.currentStock;
//       productForm.querySelector('[name="status"]').value = data.status;
//       productForm.querySelector('[name="description"]').value = data.description;

//       const imageInput = productForm.querySelector('[name="imageFile"]');
//       const imagePreview = $('#current-product-image');
//       const imageContainer = $('#current-image-container');
//       const imageName = $('#current-image-name');

//       imageInput.value = '';

//       if (data.image) {
//         imagePreview.src = data.image.startsWith('/')
//           ? data.image
//           : '/uploads/products/' + data.id + '/' + data.image;
//         imageName.textContent = data.image.split('/').pop();
//         imageContainer.style.display = 'block';
//       } else {
//         imagePreview.src = '';
//         imageName.textContent = '';
//         imageContainer.style.display = 'none';
//       }
//     });
//   });

//   if (window.location.hash === '#new-product') {
//     const modal = $('#product-modal');

//     if (modal && window.bootstrap) {
//       bootstrap.Modal.getOrCreateInstance(modal).show();
//     }
//     productForm.querySelector('[name="id"]').value = '';
//     productForm.querySelector('[name="name"]').value = '';
//     productForm.querySelector('[name="category"]').value = '';
//     productForm.querySelector('[name="price"]').value = '';
//     productForm.querySelector('[name="openingStock"]').value = '';
//     productForm.querySelector('[name="currentStock"]').value = '';
//     productForm.querySelector('[name="status"]').value = '';
//     productForm.querySelector('[name="description"]').value = '';
//     productForm.querySelector('[name="imageFile"]').value = '';

//     modalTitle.textContent = 'Add a new product';
//     submitBtn.textContent = 'Create New product';
//   }

//   filterRows();
// }


function initProducts() {
  const search = $('#product-search');
  const category = $('#product-category');
  const body = $('#products-table-body');
  const count = $('#product-count');

  if (!body) return;

  const productForm = $('#product-form');
  const modal = $('#product-modal');
  const modalTitle = $('#product-modal-title');
  const submitBtn = $('#product-submit-btn');

  if (!productForm) return;

  const imageInput = productForm.querySelector('[name="imageFile"]');
  const imagePreview = $('#current-product-image');
  const imageContainer = $('#current-image-container');
  const imageName = $('#current-image-name');

  // Filter products
  const filterRows = () => {
    const query = (search?.value || '').trim().toLowerCase();
    const selectedCategory = category?.value || 'All';

    let visibleCount = 0;

    $$('#products-table-body tr[data-name]').forEach((row) => {
      const matches = rowMatches(row, query, selectedCategory);

      row.hidden = !matches;

      if (matches) visibleCount++;
    });

    if (count) count.textContent = visibleCount;
  };

  search?.addEventListener('input', filterRows);
  category?.addEventListener('change', filterRows);

  // Reset product form
  const resetProductForm = () => {
    productForm.reset();

    productForm.querySelector('[name="id"]').value = '';

    imagePreview.src = '';
    imageName.textContent = '';
    imageContainer.style.display = 'none';
  };

  // Add product
  if (window.location.hash === '#new-product') {

    resetProductForm();

    modalTitle.textContent = 'Add a new product';
    submitBtn.textContent = 'Create New Product';

    bootstrap.Modal.getOrCreateInstance(modal).show();
  }
  const addProductBtn = $('#product-modal-trigger');

  addProductBtn?.addEventListener('click', () => {

    // resetProductForm();
    productForm.reset();

    productForm.querySelector('[name="id"]').value = '0';

    imagePreview.src = '';
    imageName.textContent = '';
    imageContainer.style.display = 'none';

    modalTitle.textContent = 'Add a new product';
    submitBtn.textContent = 'Create New Product';

  });

  // Edit product
  $$('.product-edit').forEach((button) => {
    button.addEventListener('click', () => {

      const data = button.dataset;

      console.log('Product data:', data);

      resetProductForm();

      // Fill product fields
      productForm.querySelector('[name="id"]').value = data.id;
      productForm.querySelector('[name="name"]').value = data.name;
      productForm.querySelector('[name="category"]').value = data.category;
      productForm.querySelector('[name="price"]').value = data.price;
      productForm.querySelector('[name="openingStock"]').value = data.openingStock;
      productForm.querySelector('[name="currentStock"]').value = data.currentStock;
      productForm.querySelector('[name="status"]').value = data.status;
      productForm.querySelector('[name="description"]').value = data.description;

      // Existing image
      if (data.image) {
        const imagePath = data.image.startsWith('/')
          ? data.image
          : `/uploads/products/${data.id}/${data.image}`;

        imagePreview.src = imagePath;
        imageName.textContent = data.image.split('/').pop();
        imageContainer.style.display = 'block';
      }

      modalTitle.textContent = 'Edit Product';
      submitBtn.textContent = 'Update Product';

      bootstrap.Modal.getOrCreateInstance(modal).show();
    });
  });

// SELECT CATEGORY FROM DROPDOWN
document.getElementById('openingStock').addEventListener('input', function () {
  document.getElementById('currentStock').value = this.value;
});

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
  // Stop if category modal doesn't exist on this page
  if (!modalElement) return;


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


  // Edit category
  const categoryForm = $('#category-form');
  const modal = $('#category-modal');
  const modalTitle = $('#category-modal-title');
  const submitBtn = $('#category-submit-btn');

  $$('.category-edit').forEach((button) => {
    button.addEventListener('click', () => {

      const data = button.dataset;

      console.log('Category data:', data);

      // resetProductForm();
       modalTitle.textContent = 'Edit Category';
      submitBtn.textContent = 'Update Category';

      // Fill product fields
      categoryForm.querySelector('[name="id"]').value = data.id;
      categoryForm.querySelector('[name="name"]').value = data.name;
      categoryForm.querySelector('[name="slug"]').value = data.slug;
      categoryForm.querySelector('[name="icon"]').value = data.icon;
      categoryForm.querySelector('[name="description"]').value = data.description;

     

      bootstrap.Modal.getOrCreateInstance(modal).show();
    });
  });

  // Add Category
  // Reset Category form
  const resetCategoryForm = () => {
    categoryForm.reset();

    categoryForm.querySelector('[name="id"]').value = '';
  };

  // Add product
  if (window.location.hash === '#new-category') {

    resetCategoryForm();

    modalTitle.textContent = 'Add a new category';
    submitBtn.textContent = 'Create New Category';

    bootstrap.Modal.getOrCreateInstance(modal).show();
  }
  const addCategoryBtn = $('#category-add');

  addCategoryBtn?.addEventListener('click', () => {

    // resetCategoryForm();
    categoryForm.reset();

    categoryForm.querySelector('[name="id"]').value = '0';

    modalTitle.textContent = 'Add a new category';
    submitBtn.textContent = 'Create New Category';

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

<<<<<<< HEAD
document.addEventListener('DOMContentLoaded', initAdmin);




=======
document.addEventListener('DOMContentLoaded', initAdmin);
>>>>>>> 0186828 (feat: complete edit and delete category)
