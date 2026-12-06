-- html2md.lua — 把《C语言复习笔记.html》的切片转成 Markdown（VitePress 方言）
-- 用法: pandoc in.html -f html -t markdown-header_attributes-subscript-superscript \
--        --markdown-headings=atx --wrap=none --lua-filter html2md.lua -o out.md
--
-- 处理规则（自下而上遍历，所以内层 Span/Div 必须先"保留"给外层处理器读取）：
--   <a class="hanchor">#</a>            → 删除（站点主题自带锚点）
--   <span class="hstar">⭐ 重点</span>   → 标题末尾的纯文本 " ⭐ 重点"
--   <span class="..."> 其它样式 span     → 解包（只留内容）
--   <div class="callout"> (由 blockquote 预处理而来) → ::: tip/info/warning/danger 容器，按首个 emoji 判定
--   <div class="tests"> 用例卡           → **用例 n · 标签** + 两列表格；输入/输出单行值用代码_span；
--                                          用例内的 .tc-ub 警示 → "⚠️ …"，.tc-note 备注 → "ℹ️ …"
--   <li class="task"><span class="tick"> → GFM 任务列表 - [ ]
--   <br>                                → 原样 <br>（表格单元格内也能用）
--   其它 <div class="tw|codecard|prebox|mblock|..."> → 解包
--   MathML <math>                        → pandoc 自动转 $$LaTeX$$
--   <sub>/<sup>                          → 原样保留（写入时关闭 subscript/superscript 扩展）
--   标题 id                              → 保留为 {#id}（VitePress 会沿用；PTA 题解里 368 处 #锚点 链接靠它不失效）

local KEEP_SPAN = { ['tc-k'] = true, ['tc-v'] = true, ['tc-n'] = true, ['tc-note-txt'] = true, ['tc-ub-txt'] = true, ['tick'] = true }
local KEEP_DIV  = { ['tc-case'] = true, ['tc-h'] = true, ['tc-row'] = true, ['tc-note'] = true, ['tc-ub'] = true }

local function has_class(el, c)
  for _, x in ipairs(el.classes) do if x == c then return true end end
  return false
end

local function md_of_inlines(inl)
  -- 关 smart（否则 "——" 写成 "------"）和 raw_attribute（否则行内 <strong> 写成 `<strong>`{=html}）
  local txt = pandoc.write(pandoc.Pandoc({ pandoc.Para(inl) }), 'markdown-subscript-superscript-smart-raw_attribute')
  return (txt:gsub('%s+$', ''))
end

local function cell(inl)                       -- 键 / 说明单元格：纯文本
  local txt = md_of_inlines(inl)
  txt = txt:gsub('|', '\\|'):gsub('\n', '<br>')
  return txt
end

local CODE_KEYS = { ['输入'] = true, ['输出'] = true, ['命令'] = true }

local function value_cell(inl, key)            -- 输入/输出/命令单元格：单行且无反引号 → 代码 span；其余键纯文本
  local txt = md_of_inlines(inl)
  if CODE_KEYS[key] and #txt > 0 and not txt:find('\n') and not txt:find('`') and not txt:find('<') then
    txt = '`' .. txt .. '`'
  end
  txt = txt:gsub('|', '\\|'):gsub('\n', '<br>')
  return txt
end

local function find_span(blocks, cls)
  for _, b in ipairs(blocks) do
    if b.t == 'Plain' or b.t == 'Para' then
      for _, i in ipairs(b.c) do
        if i.t == 'Span' and has_class(i, cls) then return i.c end
      end
    end
  end
  return nil
end

-- CommonMark 侧翼规则：** 紧贴中文标点时无法配对，例如 `**「图灵机」**通用`、`**Alan Turing（图灵）**的两项贡献`
-- 会原样显示 **。判定：开启 ** 后是标点且前面是"非空白非标点"，或闭合 ** 前是标点且后面是"非空白非标点"，
-- 就把这个 Strong/Emph 改写成 <strong>…</strong> 原样 HTML（内部 code/链接仍由 writer 生成）。
local PUNCT_SRC = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~（）「」『』【】《》〈〉“”‘’、。，；：！？…—·'
local punct = {}
for ch in PUNCT_SRC:gmatch('[%z\1-\127\194-\244][\128-\191]*') do punct[ch] = true end

local function first_char(s) return s ~= '' and s:match('^[%z\1-\127\194-\244][\128-\191]*') or nil end
local function last_char(s)
  local last
  for ch in s:gmatch('[%z\1-\127\194-\244][\128-\191]*') do last = ch end
  return last
end
local function edge_text(inl)                   -- 只关心首/末字符，取纯文本即可
  if inl.t == 'Str' or inl.t == 'Code' then return inl.text end
  if inl.t == 'Space' or inl.t == 'SoftBreak' or inl.t == 'LineBreak' then return ' ' end
  if inl.t == 'RawInline' then return '<' end   -- 以 < 开头，按标点处理
  return pandoc.utils.stringify(inl)
end
local function bad_flanking(content, prev, nxt)
  local s = pandoc.utils.stringify(pandoc.Plain(content))
  local fc, lc = first_char(s), last_char(s)
  if not fc then return false end
  local pc = prev and last_char(edge_text(prev)) or nil
  local nc = nxt and first_char(edge_text(nxt)) or nil
  local open_bad = punct[fc] and not (pc == nil or pc == ' ' or punct[pc])
  local close_bad = punct[lc] and not (nc == nil or nc == ' ' or punct[nc])
  return open_bad or close_bad
end

local function fix_emphasis(inl)
  local out = {}
  for i, e in ipairs(inl) do
    if (e.t == 'Strong' or e.t == 'Emph') and bad_flanking(e.c, inl[i - 1], inl[i + 1]) then
      local tag = (e.t == 'Strong') and 'strong' or 'em'
      out[#out + 1] = pandoc.RawInline('html', '<' .. tag .. '>')
      for _, x in ipairs(fix_emphasis(e.c)) do out[#out + 1] = x end
      out[#out + 1] = pandoc.RawInline('html', '</' .. tag .. '>')
    elseif e.t == 'Span' then                   -- 保留下来的 tc-* span，进去继续修（必须重建元素，改代理字段不会回写）
      out[#out + 1] = pandoc.Span(fix_emphasis(e.c), e.attr)
    else
      out[#out + 1] = e
    end
  end
  return out
end

local function fix_block_inlines(blk)
  if blk.t == 'Para' or blk.t == 'Plain' then blk.c = fix_emphasis(blk.c) end
  if blk.t == 'Header' then blk.c = fix_emphasis(blk.c) end
  return blk
end
Para = fix_block_inlines
Plain = fix_block_inlines
Header = fix_block_inlines

-- （已验证不需要 Table 处理器：AST 表格单元格里 pandoc 写管道表时 "——" 原样保留。曾经出现过的 "------"
--   来自下面 md_of_inlines 用默认 writer 生成用例卡文本，关掉 smart 即可。）
-- 教训备查：① 不能在 Table 处理器里就地改 cell.contents[i].c，嵌套代理的字段修改不会回写，单元格会被清空；
--   ② 构造器要用位置参数（实测 TableHead(rows, attr)、TableBody(head, body, row_head_columns, attr)、
--   Table(caption, colspecs, head, bodies, foot)），{a=…} 写法会静默得到空列表；③ Lua 模式不认 UTF-8，[^—] 会按字节切。

function Link(el)
  if has_class(el, 'hanchor') then return {} end
  el.content = fix_emphasis(el.content)
  return el
end

function Span(el)
  local c = el.classes[1]
  if c == 'hstar' then
    return { pandoc.Space(), pandoc.Str '⭐', pandoc.Space(), pandoc.Str '重点' }
  end
  if KEEP_SPAN[c] then return nil end
  return el.content
end

function LineBreak(el)
  return pandoc.RawInline('html', '<br>')
end

-- 无语言代码块：pandoc 会写成 4 空格缩进代码，这里改成不带语言标记的围栏（VitePress 按纯文本渲染）
function CodeBlock(el)
  if #el.classes > 0 or el.identifier ~= '' then return nil end
  local text = el.text:gsub('%s+$', '')
  local fence = '```'
  while text:find(fence, 1, true) do fence = fence .. '`' end
  return pandoc.RawBlock('markdown', fence .. '\n' .. text .. '\n' .. fence)
end

-- <li class="task"><span class="tick"></span>text</li>  →  - [ ] text
function BulletList(el)
  local newitems = {}
  for _, item in ipairs(el.content) do
    local blocks = {}
    for j, blk in ipairs(item) do
      if j == 1 and (blk.t == 'Plain' or blk.t == 'Para') and blk.c[1]
         and blk.c[1].t == 'Span' and has_class(blk.c[1], 'tick') then
        local inl = { pandoc.Str '☐', pandoc.Space() }   -- pandoc 用 ☐/☑ 表示未勾/已勾，写出时自动变成 - [ ]
        for k = 2, #blk.c do inl[#inl + 1] = blk.c[k] end
        blk = pandoc.Plain(inl)
      end
      blocks[#blocks + 1] = blk
    end
    newitems[#newitems + 1] = blocks
  end
  return pandoc.BulletList(newitems)
end

function Div(el)
  local c1 = el.classes[1]
  if KEEP_DIV[c1] then return nil end

  if has_class(el, 'callout') then
    local kind = 'info'
    local blocks = {}
    for i, blk in ipairs(el.content) do
      if i == 1 and (blk.t == 'Para' or blk.t == 'Plain') and blk.c[1] and blk.c[1].t == 'Str' then
        local s = blk.c[1].text
        if s:find('⚠') then kind = 'warning'
        elseif s:find('❌') or s:find('🚫') then kind = 'danger'
        elseif s:find('💡') or s:find('✅') or s:find('⭐') then kind = 'tip' end
        local rest, start = {}, 2
        if blk.c[2] and blk.c[2].t == 'Space' then start = 3 end
        for k = start, #blk.c do rest[#rest + 1] = blk.c[k] end
        blk = pandoc.Para(rest)
      end
      blocks[#blocks + 1] = blk
    end
    return pandoc.Div(blocks, pandoc.Attr('', { kind }))
  end

  if has_class(el, 'tests') then
    local out, n = {}, 0
    for _, case in ipairs(el.content) do
      if case.t == 'Div' and has_class(case, 'tc-case') then
        n = n + 1
        local label, note, ub, rows = nil, nil, nil, {}
        for _, part in ipairs(case.content) do
          if part.t == 'Div' then
            if has_class(part, 'tc-h') then
              local s = find_span(part.content, 'tc-n')
              if s then label = pandoc.utils.stringify(pandoc.Para(s)) end
            elseif has_class(part, 'tc-ub') then          -- "⚠ 本次实测值，不作标准答案" 之类的用例级警示
              local s = find_span(part.content, 'tc-ub-txt')
              if s then ub = md_of_inlines(s) end
            elseif has_class(part, 'tc-note') then
              local s = find_span(part.content, 'tc-note-txt')
              if s then note = md_of_inlines(s) end
            elseif has_class(part, 'tc-row') then
              local k = find_span(part.content, 'tc-k')
              local v = find_span(part.content, 'tc-v')
              if k and v then rows[#rows + 1] = { k, v } end
            end
          end
        end
        local title
        if label and n == 1 then title = '**' .. label .. '**'
        elseif label and not label:match('^用例 %d+$') then title = string.format('**用例 %d · %s**', n, label)
        else title = string.format('**用例 %d**', n) end
        local parts = { title }
        if ub then parts[#parts + 1] = '⚠️ ' .. ub end
        if note then parts[#parts + 1] = 'ℹ️ ' .. note end
        local lines = { '|  |  |', '|---|---|' }
        for _, r in ipairs(rows) do
          local key = pandoc.utils.stringify(pandoc.Para(r[1]))
          lines[#lines + 1] = '| ' .. cell(r[1]) .. ' | ' .. value_cell(r[2], key) .. ' |'
        end
        parts[#parts + 1] = table.concat(lines, '\n')
        out[#out + 1] = table.concat(parts, '\n\n')
      end
    end
    -- 整个用例卡写进一个 RawBlock：块之间必须空行隔开，否则 markdown-it 会把表格吞进上一段
    if #out > 0 then return pandoc.RawBlock('markdown', table.concat(out, '\n\n')) end
  end

  return el.content   -- 其余布局 div：解包
end
