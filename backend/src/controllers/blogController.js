const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

function generateSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/**
 * Get public blog posts
 */
async function getPublicBlogPosts(req, res) {
  try {
    const { category, tag, search } = req.query;
    const where = { isPublished: true };

    if (category && category !== 'All') where.category = category;
    if (search) {
      where.OR = [
        { titleEn: { contains: search } },
        { titleTr: { contains: search } },
        { summaryEn: { contains: search } },
        { summaryTr: { contains: search } },
      ];
    }

    const posts = await prisma.blogPost.findMany({
      where,
      orderBy: [{ publishDate: 'desc' }],
    });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blog posts.', error: error.message });
  }
}

/**
 * Get single blog post by slug or ID
 */
async function getBlogPostBySlug(req, res) {
  try {
    const { slug } = req.params;

    const post = await prisma.blogPost.findFirst({
      where: {
        OR: [{ slugEn: slug }, { slugTr: slug }, { id: slug }],
      },
    });

    if (!post) return res.status(404).json({ message: 'Blog post not found.' });

    // Increment views count
    await prisma.blogPost.update({
      where: { id: post.id },
      data: { viewsCount: { increment: 1 } },
    });

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blog post.', error: error.message });
  }
}

/**
 * Admin: Get all blog posts
 */
async function getAllBlogPostsAdmin(req, res) {
  try {
    const posts = await prisma.blogPost.findMany({
      orderBy: [{ createdAt: 'desc' }],
    });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blog posts for admin.' });
  }
}

/**
 * Admin: Create Blog Post
 */
async function createBlogPost(req, res) {
  try {
    const {
      titleEn,
      titleTr,
      contentEn,
      contentTr,
      summaryEn,
      summaryTr,
      category,
      tags,
      isPublished,
      metaTitleEn,
      metaTitleTr,
      metaDescEn,
      metaDescTr,
    } = req.body;

    let featuredImage = req.body.featuredImage || null;
    if (req.file) {
      featuredImage = `/uploads/images/${req.file.filename}`;
    }

    const slugEn = generateSlug(titleEn) + '-' + Date.now().toString().slice(-4);
    const slugTr = generateSlug(titleTr) + '-' + Date.now().toString().slice(-4);

    let parsedTags = [];
    if (tags) {
      try {
        parsedTags = typeof tags === 'string' ? JSON.parse(tags) : tags;
      } catch (e) {
        parsedTags = tags.split(',').map((t) => t.trim());
      }
    }

    const post = await prisma.blogPost.create({
      data: {
        titleEn,
        titleTr,
        slugEn,
        slugTr,
        contentEn,
        contentTr,
        summaryEn: summaryEn || contentEn.substring(0, 150) + '...',
        summaryTr: summaryTr || contentTr.substring(0, 150) + '...',
        featuredImage,
        category: category || 'Development',
        tags: JSON.stringify(parsedTags),
        isPublished: isPublished === undefined ? true : isPublished === 'true' || isPublished === true,
        metaTitleEn: metaTitleEn || titleEn,
        metaTitleTr: metaTitleTr || titleTr,
        metaDescEn: metaDescEn || summaryEn,
        metaDescTr: metaDescTr || summaryTr,
      },
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'CREATE_BLOG_POST',
      details: `Created blog post: ${post.titleEn}`,
      req,
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Error creating blog post.', error: error.message });
  }
}

/**
 * Admin: Update Blog Post
 */
async function updateBlogPost(req, res) {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (req.file) {
      updateData.featuredImage = `/uploads/images/${req.file.filename}`;
    }

    if (updateData.tags && typeof updateData.tags !== 'string') {
      updateData.tags = JSON.stringify(updateData.tags);
    }
    if (updateData.isPublished !== undefined) {
      updateData.isPublished = updateData.isPublished === 'true' || updateData.isPublished === true;
    }

    const updated = await prisma.blogPost.update({
      where: { id },
      data: updateData,
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPDATE_BLOG_POST',
      details: `Updated blog post: ${updated.titleEn}`,
      req,
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating blog post.', error: error.message });
  }
}

/**
 * Admin: Delete Blog Post
 */
async function deleteBlogPost(req, res) {
  try {
    const { id } = req.params;
    await prisma.blogPost.delete({ where: { id } });
    res.json({ message: 'Blog post deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting blog post.' });
  }
}

module.exports = {
  getPublicBlogPosts,
  getBlogPostBySlug,
  getAllBlogPostsAdmin,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
};
