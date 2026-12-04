const Infra = require('../models/Infra');

// @desc    Register a new infrastructure service
// @route   POST /api/v1/infra
// @access  Private (Admin)
exports.registerInfra = async (req, res) => {
  try {
    const data = { ...req.body };

    // Parse JSON strings if they come from FormData
    if (typeof data.businessHours === 'string') {
      try {
        data.businessHours = JSON.parse(data.businessHours);
      } catch (e) {
        console.error('Failed to parse businessHours:', e);
      }
    }

    if (typeof data.extraFields === 'string') {
      try {
        data.extraFields = JSON.parse(data.extraFields);
      } catch (e) {
        console.error('Failed to parse extraFields:', e);
      }
    }

    if (typeof data.gates === 'string') {
      try {
        data.gates = JSON.parse(data.gates);
      } catch (e) {
        console.error('Failed to parse gates:', e);
      }
    }

    // Handle uploaded photos
    if (req.files && req.files.length > 0) {
      const fs = require('fs');
      const path = require('path');

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(__dirname, '../uploads/infra');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      data.photos = [];
      if (data.gates && Array.isArray(data.gates)) {
        data.gates.forEach(g => g.photos = []);
      }

      for (let file of req.files) {
        const filename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.]/g, '')}`;
        const filepath = path.join(uploadsDir, filename);
        fs.writeFileSync(filepath, file.buffer);
        const fileUrl = `/uploads/infra/${filename}`;

        if (file.fieldname === 'photos') {
          data.photos.push(fileUrl);
        } else if (file.fieldname.startsWith('gate_photos_')) {
          const gateIndex = parseInt(file.fieldname.split('_')[2]);
          if (data.gates && data.gates[gateIndex]) {
            if (!data.gates[gateIndex].photos) data.gates[gateIndex].photos = [];
            data.gates[gateIndex].photos.push(fileUrl);
          }
        }
      }

      console.log(`Saved main photos and gate photos.`);
    }

    console.log('Creating infra with data:', { name: data.name, category: data.category, contact: data.contact, address: data.address, photoCount: data.photos?.length || 0 });

    const infra = await Infra.create(data);
    res.status(201).json({
      success: true,
      data: infra
    });
  } catch (err) {
    console.error('Infra registration error:', err.message);
    console.error('Error details:', err);
    res.status(400).json({
      success: false,
      message: err.message,
      errors: err.errors ? Object.keys(err.errors).map(k => `${k}: ${err.errors[k].message}`) : []
    });
  }
};

// @desc    Get all infrastructure services
// @route   GET /api/v1/infra
// @access  Public
exports.getAllInfra = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } },
          { address: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const total = await Infra.countDocuments(query);
    const infra = await Infra.find(query)
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    console.log(`[Infra] Fetched ${infra.length} records (page ${page})`);

    res.status(200).json({
      success: true,
      total,
      count: infra.length,
      page,
      pages: Math.ceil(total / limit),
      data: infra
    });
  } catch (err) {
    console.error('Infra fetch error:', err.message);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update infra status
// @route   PUT /api/v1/infra/:id/status
// @access  Private (Admin)
exports.updateInfraStatus = async (req, res) => {
  try {
    const infra = await Infra.findByIdAndUpdate(req.params.id, { isApproved: req.body.isApproved }, {
      new: true,
      runValidators: true
    });

    if (!infra) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }

    res.status(200).json({
      success: true,
      data: infra
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete/Reject infrastructure
// @route   DELETE /api/v1/infra/:id
// @access  Private (Admin)
exports.deleteInfra = async (req, res) => {
  try {
    const infra = await Infra.findByIdAndDelete(req.params.id);

    if (!infra) {
      return res.status(404).json({ success: false, message: 'Infrastructure not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Infrastructure deleted successfully',
      data: infra
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc Update infra
exports.updateInfra = async (req, res) => { try { let infra = await require('../models/Infra').findById(req.params.id); if (!infra) return res.status(404).json({ success: false, message: 'Not found' }); infra = await require('../models/Infra').findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); res.status(200).json({ success: true, data: infra }); } catch (err) { res.status(400).json({ success: false, message: err.message }); } };
