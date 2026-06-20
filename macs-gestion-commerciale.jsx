import React, { useState } from 'react';

export default function MacsGestion() {
  const [transactions, setTransactions] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [customPrice, setCustomPrice] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');

  const services = [
    { id: 1, nom: 'Photo d\'identité', prix: 1000 },
    { id: 2, nom: 'Photo identité Amateur', prix: 500 },
    { id: 3, nom: 'Photo 10x15', prix: 500 },
    { id: 4, nom: 'Impression Couleur forte', prix: 500 },
    { id: 5, nom: 'Impression Couleur Grande', prix: 1000 },
    { id: 6, nom: 'Agrandissement', prix: null },
    { id: 7, nom: 'Impression NB', prix: 50 },
    { id: 8, nom: 'Impression couleur', prix: 300 },
    { id: 9, nom: 'Photocopie couleur', prix: 300 },
    { id: 10, nom: 'Photocopie NB Recto', prix: 25 },
    { id: 11, nom: 'Photocopie NB Recto verso', prix: 50 },
    { id: 12, nom: 'Copie Permis/Carte grise', prix: 1000 },
    { id: 13, nom: 'Copie Carte Biométrique/NINA', prix: 500 },
    { id: 14, nom: 'Plastification A4', prix: 500 },
    { id: 15, nom: 'Plastification moyenne', prix: 300 },
    { id: 16, nom: 'Plastification petite taille', prix: 250 },
    { id: 17, nom: 'Numérisation', prix: 100 },
    { id: 18, nom: 'Envoi de fichier', prix: 100 },
    { id: 19, nom: 'Autocollant', prix: 500 },
    { id: 20, nom: 'Reliure', prix: 400 },
    { id: 21, nom: 'Enveloppe grande', prix: 100 },
    { id: 22, nom: 'Enveloppe petit', prix: 50 },
    { id: 23, nom: 'Chemise', prix: 50 },
    { id: 24, nom: 'Chemise standard', prix: 100 },
    { id: 25, nom: 'Feuille de demande', prix: 50 },
    { id: 26, nom: 'Classeur', prix: 400 },
  ];

  const addTransaction = (serviceId) => {
    const service = services.find(s => s.id === serviceId);
    if (!service) return;

    let prix = service.prix;
    if (service.prix === null) {
      prix = parseFloat(customPrice) || 0;
      if (prix <= 0) {
        alert('Veuillez entrer un prix valide');
        return;
      }
      setCustomPrice('');
    }

    const newTransaction = {
      id: Date.now(),
      serviceId,
      nom: service.nom,
      prix,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };

    setTransactions([newTransaction, ...transactions]);
    setSelectedService(null);
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const updateTransaction = (id, newPrice) => {
    setTransactions(
      transactions.map(t => (t.id === id ? { ...t, prix: parseFloat(newPrice) } : t))
    );
    setEditingId(null);
    setEditPrice('');
  };

  const totalEncaisse = transactions.reduce((sum, t) => sum + t.prix, 0);
  const totalDepenses = 0;
  const solde = totalEncaisse - totalDepenses;

  const exportPDF = () => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = () => {
      const { jsPDF } = window;
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      let yPos = 15;

      doc.setFillColor(30, 64, 175);
      doc.rect(0, 0, pageWidth, 25, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont(undefined, 'bold');
      doc.text('MACS GESTION COMMERCIALE', pageWidth / 2, 15, { align: 'center' });

      yPos = 35;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      const today = new Date().toLocaleDateString('fr-FR');
      doc.text(`Rapport du: ${today}`, 15, yPos);
      yPos += 10;

      doc.setFont(undefined, 'bold');
      doc.setFontSize(11);
      doc.text('Résumé Financier', 15, yPos);
      yPos += 7;

      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      doc.text(`Somme Encaissée: ${totalEncaisse.toLocaleString('fr-FR')} F`, 15, yPos);
      yPos += 6;
      doc.text(`Dépenses: ${totalDepenses.toLocaleString('fr-FR')} F`, 15, yPos);
      yPos += 6;
      doc.setTextColor(200, 0, 0);
      doc.setFont(undefined, 'bold');
      doc.text(`Solde: ${solde.toLocaleString('fr-FR')} F`, 15, yPos);
      yPos += 12;

      doc.setTextColor(0, 0, 0);
      doc.setFont(undefined, 'bold');
      doc.setFontSize(11);
      doc.text('Détail des Transactions', 15, yPos);
      yPos += 7;

      const tableData = transactions.map((t, idx) => [
        (idx + 1).toString(),
        t.nom,
        t.prix.toLocaleString('fr-FR') + ' F',
        t.timestamp,
      ]);

      if (tableData.length === 0) {
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);
        doc.text('Aucune transaction enregistrée', 15, yPos);
      } else {
        doc.autoTable({
          startY: yPos,
          head: [['N°', 'Service', 'Prix', 'Heure']],
          body: tableData,
          headStyles: { fillColor: [30, 64, 175], textColor: 255, fontSize: 9 },
          bodyStyles: { fontSize: 8 },
          margin: { left: 15, right: 15 },
          didDrawPage: (data) => {
            const pageCount = doc.internal.pages.length - 1;
            if (pageCount > 0) {
              doc.setFontSize(9);
              doc.text(
                `Page ${pageCount}`,
                pageWidth / 2,
                pageHeight - 10,
                { align: 'center' }
              );
            }
          },
        });
      }

      doc.save(`MACS_Rapport_${today.replace(/\//g, '-')}.pdf`);
    };
    document.body.appendChild(script);
  };

  return (
    <div style={{ backgroundColor: 'var(--color-background-tertiary)', minHeight: '100vh', padding: '0' }}>
      <div style={{
        background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
        color: 'white',
        padding: '2rem 1.5rem',
        borderBottom: '4px solid #f59e0b',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{
            fontSize: '28px',
            fontWeight: '600',
            margin: '0 0 0.5rem 0',
            letterSpacing: '0.5px',
          }}>
            MACS
          </h1>
          <p style={{
            fontSize: '14px',
            margin: '0',
            opacity: '0.95',
            fontWeight: '300',
          }}>
            Gestion Commerciale et Financière
          </p>
        </div>
      </div>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem 1.5rem',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          marginBottom: '2rem',
        }}>
          <div style={{
            background: 'white',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: '12px',
            padding: '1rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}>
            <p style={{
              fontSize: '12px',
              color: 'var(--color-text-secondary)',
              margin: '0 0 0.5rem 0',
              textTransform: 'uppercase',
              fontWeight: '500',
              letterSpacing: '0.5px',
            }}>
              Somme Encaissée
            </p>
            <p style={{
              fontSize: '24px',
              fontWeight: '600',
              margin: '0',
              color: '#1e40af',
            }}>
              {totalEncaisse.toLocaleString('fr-FR')} F
            </p>
          </div>

          <div style={{
            background: 'white',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: '12px',
            padding: '1rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}>
            <p style={{
              fontSize: '12px',
              color: 'var(--color-text-secondary)',
              margin: '0 0 0.5rem 0',
              textTransform: 'uppercase',
              fontWeight: '500',
              letterSpacing: '0.5px',
            }}>
              Dépenses
            </p>
            <p style={{
              fontSize: '24px',
              fontWeight: '600',
              margin: '0',
              color: '#1e40af',
            }}>
              {totalDepenses.toLocaleString('fr-FR')} F
            </p>
          </div>

          <div style={{
            background: '#fee2e2',
            border: '0.5px solid #fca5a5',
            borderRadius: '12px',
            padding: '1rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}>
            <p style={{
              fontSize: '12px',
              color: '#991f1f',
              margin: '0 0 0.5rem 0',
              textTransform: 'uppercase',
              fontWeight: '500',
              letterSpacing: '0.5px',
            }}>
              Solde
            </p>
            <p style={{
              fontSize: '24px',
              fontWeight: '600',
              margin: '0',
              color: '#dc2626',
            }}>
              {solde.toLocaleString('fr-FR')} F
            </p>
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '2rem',
          flexWrap: 'wrap',
        }}>
          <button
            onClick={exportPDF}
            style={{
              backgroundColor: '#f59e0b',
              color: '#1e40af',
              border: 'none',
              padding: '10px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <i className="ti ti-download" style={{ fontSize: '16px' }}></i>
            Télécharger Rapport PDF
          </button>
        </div>

        <div style={{
          background: 'white',
          border: '0.5px solid var(--color-border-tertiary)',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '2rem',
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '500',
            margin: '0 0 1.5rem 0',
            color: '#1e40af',
          }}>
            Sélectionner un service
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: '10px',
          }}>
            {services.map(service => (
              <button
                key={service.id}
                onClick={() => {
                  setSelectedService(service.id);
                  if (service.prix === null) {
                    setCustomPrice('');
                  }
                }}
                style={{
                  background: selectedService === service.id ? '#1e40af' : 'var(--color-background-secondary)',
                  color: selectedService === service.id ? 'white' : 'var(--color-text-primary)',
                  border: selectedService === service.id
                    ? '2px solid #f59e0b'
                    : '0.5px solid var(--color-border-tertiary)',
                  borderRadius: '8px',
                  padding: '12px 10px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  fontSize: '12px',
                  fontWeight: '500',
                  textAlign: 'center',
                }}
                onMouseEnter={(e) => {
                  if (selectedService !== service.id) {
                    e.target.style.borderColor = '#f59e0b';
                    e.target.style.background = '#fef3c7';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedService !== service.id) {
                    e.target.style.borderColor = 'var(--color-border-tertiary)';
                    e.target.style.background = 'var(--color-background-secondary)';
                  }
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>
                  {service.nom}
                </div>
                {service.prix !== null && (
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    color: selectedService === service.id ? '#fbbf24' : '#f59e0b',
                  }}>
                    {service.prix} F
                  </div>
                )}
              </button>
            ))}
          </div>

          {selectedService !== null && services.find(s => s.id === selectedService)?.prix === null && (
            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '0.5px solid var(--color-border-tertiary)' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '500',
                color: 'var(--color-text-secondary)',
                marginBottom: '6px',
              }}>
                Prix personnalisé (en Francs)
              </label>
              <input
                type="number"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                placeholder="Entrez le prix"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '0.5px solid var(--color-border-tertiary)',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          )}

          {selectedService !== null && (
            <button
              onClick={() => addTransaction(selectedService)}
              style={{
                marginTop: '1.5rem',
                width: '100%',
                background: '#1e40af',
                color: 'white',
                border: 'none',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <i className="ti ti-plus" style={{ fontSize: '16px' }}></i>
              Ajouter à la vente
            </button>
          )}
        </div>

        {transactions.length > 0 && (
          <div style={{
            background: 'white',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: '12px',
            padding: '1.5rem',
          }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '500',
              margin: '0 0 1.5rem 0',
              color: '#1e40af',
            }}>
              Ventes du jour ({transactions.length})
            </h2>

            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px',
              }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border-secondary)' }}>
                    <th style={{
                      padding: '10px 8px',
                      textAlign: 'left',
                      fontWeight: '600',
                      color: '#1e40af',
                    }}>
                      Service
                    </th>
                    <th style={{
                      padding: '10px 8px',
                      textAlign: 'right',
                      fontWeight: '600',
                      color: '#1e40af',
                    }}>
                      Prix (F)
                    </th>
                    <th style={{
                      padding: '10px 8px',
                      textAlign: 'center',
                      fontWeight: '600',
                      color: '#1e40af',
                    }}>
                      Heure
                    </th>
                    <th style={{
                      padding: '10px 8px',
                      textAlign: 'center',
                      fontWeight: '600',
                      color: '#1e40af',
                    }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(transaction => (
                    <tr
                      key={transaction.id}
                      style={{
                        borderBottom: '0.5px solid var(--color-border-tertiary)',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f3f4f6';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <td style={{ padding: '10px 8px' }}>
                        {transaction.nom}
                      </td>
                      <td style={{
                        padding: '10px 8px',
                        textAlign: 'right',
                        fontWeight: '600',
                        color: '#f59e0b',
                      }}>
                        {editingId === transaction.id ? (
                          <input
                            type="number"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            style={{
                              width: '80px',
                              padding: '4px 6px',
                              border: '0.5px solid var(--color-border-tertiary)',
                              borderRadius: '4px',
                              fontSize: '12px',
                            }}
                            autoFocus
                          />
                        ) : (
                          transaction.prix.toLocaleString('fr-FR')
                        )}
                      </td>
                      <td style={{
                        padding: '10px 8px',
                        textAlign: 'center',
                        color: 'var(--color-text-secondary)',
                      }}>
                        {transaction.timestamp}
                      </td>
                      <td style={{
                        padding: '10px 8px',
                        textAlign: 'center',
                      }}>
                        {editingId === transaction.id ? (
                          <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                            <button
                              onClick={() => updateTransaction(transaction.id, editPrice)}
                              style={{
                                background: '#10b981',
                                color: 'white',
                                border: 'none',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                fontWeight: '500',
                              }}
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => {
                                setEditingId(null);
                                setEditPrice('');
                              }}
                              style={{
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                fontWeight: '500',
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                            <button
                              onClick={() => {
                                setEditingId(transaction.id);
                                setEditPrice(transaction.prix.toString());
                              }}
                              style={{
                                background: '#3b82f6',
                                color: 'white',
                                border: 'none',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '2px',
                              }}
                              title="Modifier"
                            >
                              <i className="ti ti-edit" style={{ fontSize: '12px' }}></i>
                            </button>
                            <button
                              onClick={() => deleteTransaction(transaction.id)}
                              style={{
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '2px',
                              }}
                              title="Supprimer"
                            >
                              <i className="ti ti-trash" style={{ fontSize: '12px' }}></i>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {transactions.length === 0 && (
          <div style={{
            background: 'white',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: '12px',
            padding: '3rem 1.5rem',
            textAlign: 'center',
            color: 'var(--color-text-secondary)',
          }}>
            <i className="ti ti-inbox" style={{
              fontSize: '48px',
              color: '#d1d5db',
              display: 'block',
              marginBottom: '12px',
            }}></i>
            <p style={{ margin: '0', fontSize: '14px' }}>
              Aucune transaction pour le moment.
            </p>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#9ca3af' }}>
              Sélectionnez un service pour commencer.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}