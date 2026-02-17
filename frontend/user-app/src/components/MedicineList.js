import React from 'react';

function MedicineList({ medicines, searchTerm, searchMedicine, addMedicine }) {

    const filteredMedicines = medicines.filter(medicine =>
        medicine.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="medicine-list-container">
            <div className="search-container">
                <input
                    type="text"
                    placeholder="Search for medicines..."
                    className="search-input"
                    value={searchTerm}
                    onChange={(e) => searchMedicine(e.target.value)}
                />
            </div>

            <div className="medicines-grid">
                {filteredMedicines.map((medicine, index) => (
                    <div key={medicine._id || index} className="medicine-card">
                        <div className="medicine-info">
                            <h3>{medicine.name}</h3>
                            <p className="description">{medicine.category}</p>
                        </div>
                        <div className="price-row">
                            <span className="price">${medicine.price}</span>
                            <button
                                className="add-btn"
                                onClick={() => addMedicine(medicine)}
                            >
                                ADD +
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MedicineList;
