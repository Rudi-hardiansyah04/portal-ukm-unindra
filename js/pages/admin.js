document.addEventListener('DOMContentLoaded', () => {
  const user = Session.requireAuth('../auth/login.html');
  if (!user) return;

  document.getElementById('welcomeUser').textContent = `Login sebagai: ${user.name} (${user.ukm})`;

  document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    Session.clear();
    window.location.href = '../auth/login.html';
  });

  renderDashboard();
});

function renderDashboard() {
  const ukmList = StorageDB.getUKM();
  const pendaftarList = StorageDB.getPendaftar();

  document.getElementById('statUkm').textContent = ukmList.length;
  document.getElementById('statPendaftar').textContent = pendaftarList.length;
  document.getElementById('statMenunggu').textContent =
    pendaftarList.filter((p) => p.status === 'Menunggu').length;

  const tbody = document.getElementById('pendaftarTableBody');
  tbody.innerHTML = pendaftarList
    .map((item, idx) => `
      <tr>
        <td>${item.npm}</td>
        <td>${item.nama}</td>
        <td>${item.prodi}</td>
        <td>${item.ukm}</td>
        <td>
          <span class="badge ${item.status === 'Diterima' ? 'badge-ok' : 'badge-wait'}">
            ${item.status}
          </span>
        </td>
        <td>
          ${
            item.status === 'Menunggu'
              ? `<button class="btn btn-primary btn-sm" onclick="terimaPendaftar(${idx})">Terima</button>`
              : '-'
          }
        </td>
      </tr>
    `)
    .join('');
}

window.terimaPendaftar = function (index) {
  const list = StorageDB.getPendaftar();
  if (!list[index]) return;
  list[index].status = 'Diterima';
  StorageDB.savePendaftar(list);
  renderDashboard();
};
