import fs from "node:fs";
import path from "node:path";

const raw = JSON.parse(fs.readFileSync("birth_procedures_raw.json", "utf8").replace(/^\uFEFF/, ""));

const attachmentFiles = {
  "019d8cf9-a6d9-73d9-a580-0c74a68e6118":
    "attachments/2.000712_to-khai-ghi-vao-so-ho-tich-viec-khai-sinh.docx",
  "019d91fb-b595-710a-b749-b7ed3e4e17f0":
    "attachments/1.001020_to-khai-dang-ky-khai-sinh.doc",
};

const submissionPlaces = {
  "2.001023": [
    "Trực tiếp tại Bộ phận tiếp nhận và trả kết quả theo cơ chế một cửa của UBND cấp xã có thẩm quyền.",
    "Trực tuyến trên Cổng Dịch vụ công Quốc gia/Cổng dịch vụ công được cơ quan có thẩm quyền cung cấp.",
    "Cơ quan phối hợp xử lý: cơ quan bảo hiểm xã hội để cấp thẻ BHYT cho trẻ dưới 6 tuổi.",
  ],
  "2.000986": [
    "Trực tiếp tại Bộ phận tiếp nhận và trả kết quả theo cơ chế một cửa của UBND cấp xã có thẩm quyền.",
    "Trực tuyến trên Cổng Dịch vụ công Quốc gia hoặc dịch vụ công liên thông/VNeID khi dịch vụ được cung cấp.",
    "Cơ quan phối hợp xử lý: cơ quan đăng ký cư trú và cơ quan bảo hiểm xã hội.",
  ],
  "2.000635": [
    "Cơ quan quản lý Cơ sở dữ liệu hộ tịch điện tử có thẩm quyền; dữ liệu nguồn của Cổng đồng thời liệt kê Sở Tư pháp.",
    "Có thể nộp trực tiếp, trực tuyến hoặc qua bưu chính theo cách thức thực hiện ghi tại trang thủ tục.",
  ],
  "2.000522": ["Trung tâm Phục vụ hành chính công/Bộ phận một cửa tiếp nhận hồ sơ của UBND cấp xã có thẩm quyền."],
  "2.000528": ["Trung tâm Phục vụ hành chính công/Bộ phận một cửa tiếp nhận hồ sơ của UBND cấp xã có thẩm quyền."],
  "2.000547": ["Trung tâm Phục vụ hành chính công/Bộ phận một cửa tiếp nhận hồ sơ của UBND cấp xã có thẩm quyền."],
  "1.004884": ["Trung tâm Phục vụ hành chính công/Bộ phận một cửa tiếp nhận hồ sơ của UBND cấp xã có thẩm quyền."],
  "1.004772": ["UBND xã, phường, thị trấn có thẩm quyền; tiếp nhận qua Trung tâm Phục vụ hành chính công/Bộ phận một cửa theo nội dung thủ tục."],
  "1.003583": ["Công chức tư pháp - hộ tịch của UBND xã, phường, thị trấn thực hiện tại nhà riêng hoặc địa điểm tổ chức đăng ký hộ tịch lưu động."],
  "1.001695": ["Trung tâm Phục vụ hành chính công/Bộ phận một cửa tiếp nhận hồ sơ của UBND cấp xã có thẩm quyền."],
  "1.001193": ["Trung tâm Phục vụ hành chính công/Bộ phận một cửa tiếp nhận hồ sơ của UBND cấp xã có thẩm quyền; có thể nộp trực tuyến trên Cổng DVCQG/ứng dụng định danh quốc gia."],
  "1.000893": ["Trung tâm Phục vụ hành chính công/Bộ phận một cửa tiếp nhận hồ sơ của UBND cấp xã có thẩm quyền."],
  "1.000689": ["UBND xã, phường, thị trấn có thẩm quyền; tiếp nhận qua Trung tâm Phục vụ hành chính công/Bộ phận một cửa theo nội dung thủ tục."],
  "1.000110": ["UBND xã, phường, thị trấn ở khu vực biên giới có thẩm quyền; tiếp nhận qua Trung tâm Phục vụ hành chính công/Bộ phận một cửa theo nội dung thủ tục."],
  "2.000712": ["Cơ quan đại diện ngoại giao/cơ quan đại diện Việt Nam ở nước ngoài có thẩm quyền."],
  "1.001020": ["Cơ quan đại diện ngoại giao/cơ quan đại diện Việt Nam ở nước ngoài có thẩm quyền."],
};

const checks = {
  basic: [
    ["Họ, chữ đệm, tên trẻ", "Bỏ trống, viết tắt hoặc khác với giấy chứng sinh", "Chuẩn hóa khoảng trắng và đối chiếu nguyên văn giấy chứng sinh"],
    ["Ngày sinh", "Sai định dạng/ngày không tồn tại hoặc không khớp giấy chứng sinh", "Dùng DD/MM/YYYY và kiểm tra ngày hợp lệ"],
    ["Giới tính", "Không chọn hoặc mâu thuẫn với giấy chứng sinh", "Đối chiếu giấy chứng sinh trước khi gửi"],
    ["Nơi sinh/quê quán", "Nhập thiếu cấp hành chính hoặc nhầm nơi sinh với nơi cư trú", "Tách đúng tỉnh, xã và cơ sở y tế/địa điểm sinh"],
    ["Thông tin cha, mẹ", "Họ tên, ngày sinh hoặc số CCCD/hộ chiếu không khớp giấy tờ", "Đối chiếu CSDL dân cư và giấy tờ gốc"],
    ["Tình trạng hôn nhân", "Khai đã kết hôn nhưng thông tin giấy chứng nhận kết hôn không khớp", "Kiểm tra số, ngày, nơi đăng ký kết hôn"],
    ["Xác nhận của người yêu cầu", "Thiếu chữ ký/xác nhận điện tử hoặc thiếu cam đoan khi phải dùng giấy cam đoan", "Chặn nộp đến khi đủ chữ ký/xác nhận bắt buộc"],
  ],
  linked: [
    ["Thông tin trẻ", "Họ tên, ngày sinh, giới tính không đồng nhất giữa khai sinh và hồ sơ BHYT/cư trú", "Dùng một nguồn dữ liệu trẻ cho cả ba thủ tục"],
    ["Số định danh của cha/mẹ", "CCCD không đủ 12 số hoặc không khớp CSDL dân cư", "Kiểm tra 12 chữ số và xác thực dữ liệu dân cư"],
    ["Nơi đăng ký thường trú của trẻ", "Chọn sai địa chỉ hoặc sai quan hệ với chủ hộ", "Xác nhận trẻ đăng ký theo cha, mẹ hay người khác và sự đồng ý cần thiết"],
    ["Thông tin chủ hộ", "Sai số định danh, họ tên hoặc thiếu ý kiến đồng ý của chủ hộ", "Đối chiếu CSDL cư trú và yêu cầu xác nhận khi pháp luật đòi hỏi"],
    ["Giấy chứng sinh", "Ngày sinh/cơ sở sinh khác dữ liệu đã khai hoặc thiếu giấy tờ thay thế", "So khớp tự động; yêu cầu người làm chứng/cam đoan khi không có giấy chứng sinh"],
    ["Đăng ký BHYT", "Sai nơi nhận thẻ/nơi khám chữa bệnh ban đầu hoặc dữ liệu cha mẹ không khớp", "Dùng danh mục hợp lệ và tái sử dụng dữ liệu hộ tịch"],
    ["Biểu mẫu và xác nhận", "Thiếu tờ khai thành phần, chữ ký hoặc xác nhận điện tử", "Kiểm tra đủ biểu mẫu tương ứng với các dịch vụ người dân đã chọn"],
  ],
  copy: [
    ["Người có sự kiện hộ tịch", "Sai họ tên/ngày sinh so với dữ liệu hộ tịch", "Tìm kiếm gần đúng nhưng yêu cầu người dùng xác nhận bản ghi"],
    ["Loại bản sao", "Chọn nhầm trích lục hộ tịch hoặc bản sao Giấy khai sinh", "Hiển thị ví dụ và mô tả kết quả trước khi nộp"],
    ["Nơi và thời điểm đăng ký", "Thiếu hoặc khai sai cơ quan/năm đăng ký gốc", "Gợi ý cơ quan quản lý dữ liệu từ thông tin người dùng"],
    ["CCCD/hộ chiếu người yêu cầu", "Sai định dạng, hết hạn hoặc không khớp họ tên", "Kiểm tra 12 số CCCD/định dạng hộ chiếu và ngày hết hạn"],
    ["Quan hệ/ủy quyền", "Người yêu cầu thay không chứng minh được quan hệ hoặc thiếu văn bản ủy quyền", "Yêu cầu giấy tờ quan hệ/ủy quyền theo đúng trường hợp"],
    ["Số lượng bản sao", "Bỏ trống, bằng 0 hoặc không khớp khoản phí", "Chỉ nhận số nguyên dương và tính phí lại tự động"],
    ["Văn bản yêu cầu", "Thiếu lý do, thông tin liên hệ hoặc chữ ký/xác nhận của cơ quan, tổ chức", "Đặt các trường này là bắt buộc theo loại người yêu cầu"],
  ],
  reregister: [
    ["Thông tin đăng ký khai sinh trước đây", "Sai nơi, năm đăng ký hoặc số quyển/số khai sinh", "Đối chiếu giấy tờ cũ và cho phép ghi rõ không nhớ nếu quy định cho phép"],
    ["Cam đoan mất bản chính", "Thiếu cam đoan hoặc vẫn khai đang còn bản chính Giấy khai sinh", "Yêu cầu xác nhận rõ điều kiện đăng ký lại"],
    ["Họ tên và ngày sinh", "Thông tin giữa các giấy tờ cá nhân hiện có không thống nhất", "Liệt kê xung đột và yêu cầu chọn căn cứ/chứng cứ"],
    ["Thông tin cha, mẹ", "Thiếu hoặc khác với hồ sơ, giấy tờ dùng làm căn cứ", "Đối chiếu từng giấy tờ và cảnh báo chênh lệch"],
    ["CCCD/hộ chiếu", "Sai định dạng, hết hạn hoặc không khớp người yêu cầu", "Kiểm tra định dạng và thời hạn sử dụng"],
    ["Tài liệu chứng minh", "Không đính kèm giấy tờ có thông tin liên quan nội dung khai sinh", "Yêu cầu ít nhất một tài liệu căn cứ phù hợp trường hợp"],
    ["Chữ ký/ủy quyền", "Thiếu chữ ký, xác nhận điện tử hoặc giấy ủy quyền hợp lệ", "Kiểm tra vai trò người nộp và giấy tờ đại diện"],
  ],
  foreign: [
    ["Họ tên trẻ và phiên âm", "Cách viết giữa giấy tờ Việt Nam, hộ chiếu và bản dịch không thống nhất", "Lưu cả tên nguyên ngữ và tên dùng trong giấy khai sinh"],
    ["Ngày/nơi sinh", "Không khớp giấy chứng sinh hoặc giấy tờ do nước ngoài cấp", "Đối chiếu ngày, quốc gia, địa danh và múi giờ nếu có"],
    ["Quốc tịch của trẻ", "Thiếu thỏa thuận chọn quốc tịch hoặc khai mâu thuẫn quốc tịch cha/mẹ", "Yêu cầu văn bản thỏa thuận đúng trường hợp"],
    ["Giấy tờ cha, mẹ", "Sai số hộ chiếu/CCCD, ngày hết hạn hoặc họ tên", "Kiểm tra định dạng theo loại giấy tờ và ngày còn hiệu lực"],
    ["Hợp pháp hóa/bản dịch", "Tài liệu nước ngoài thiếu hợp pháp hóa, chứng nhận lãnh sự hoặc bản dịch hợp lệ khi không được miễn", "Phân nhánh theo quốc gia và điều ước/diện miễn"],
    ["Tình trạng hôn nhân", "Thông tin kết hôn không khớp dữ liệu/giấy chứng nhận", "Đối chiếu số, ngày, nơi đăng ký và bản dịch"],
    ["Chữ ký/xác nhận", "Thiếu chữ ký của người yêu cầu hoặc xác nhận trên thỏa thuận quốc tịch", "Chặn gửi đến khi đủ chủ thể phải ký"],
  ],
  recordForeign: [
    ["Loại việc hộ tịch", "Chọn sai khai sinh/giám hộ/nhận cha mẹ con/việc khác", "Ràng buộc biểu mẫu và hồ sơ theo đúng loại việc"],
    ["Cơ quan và quốc gia đã giải quyết", "Tên cơ quan, quốc gia hoặc số văn bản không đầy đủ", "Yêu cầu đủ cơ quan, quốc gia, số và ngày cấp"],
    ["Nội dung sự kiện", "Họ tên, ngày hoặc quan hệ trong tờ khai khác văn bản nước ngoài", "So khớp từng trường với bản gốc và bản dịch"],
    ["Hợp pháp hóa/bản dịch", "Thiếu hợp pháp hóa/chứng nhận lãnh sự hoặc bản dịch hợp lệ khi không được miễn", "Kiểm tra điều ước, diện miễn và chứng thực bản dịch"],
    ["CCCD/hộ chiếu người yêu cầu", "Sai định dạng, hết hạn hoặc không khớp hồ sơ", "Xác thực loại giấy tờ, số và thời hạn"],
    ["Quan hệ/ủy quyền", "Người nộp thay thiếu giấy tờ chứng minh hoặc văn bản ủy quyền", "Kiểm tra vai trò và tài liệu đại diện"],
    ["Chữ ký/xác nhận", "Thiếu chữ ký hoặc xác nhận điện tử trên tờ khai", "Bắt buộc hoàn tất trước khi gửi"],
  ],
  existingDocs: [
    ["Họ tên hiện tại và khi sinh", "Các giấy tờ cá nhân ghi khác nhau nhưng không được khai báo xung đột", "Trích xuất từng giấy tờ và hiển thị bảng so sánh"],
    ["Ngày sinh", "Sai định dạng hoặc không thống nhất giữa hồ sơ cá nhân", "Kiểm tra ngày hợp lệ và yêu cầu giải trình chênh lệch"],
    ["Nơi sinh/quê quán", "Thiếu cấp hành chính hoặc khác giữa các giấy tờ", "Chuẩn hóa theo danh mục địa giới và giữ nguyên thông tin lịch sử"],
    ["Thông tin cha, mẹ", "Thiếu hoặc không khớp tài liệu dùng làm căn cứ", "Đối chiếu họ tên, năm sinh, quốc tịch từng người"],
    ["CCCD/hộ chiếu", "Sai định dạng, hết hạn hoặc không thuộc người yêu cầu", "Kiểm tra 12 số CCCD/định dạng hộ chiếu và danh tính"],
    ["Tài liệu làm căn cứ", "Thiếu hồ sơ/giấy tờ cá nhân có thông tin chứng minh việc sinh", "Yêu cầu tải đủ mặt, rõ nét và phân loại tài liệu"],
    ["Cam đoan/chữ ký", "Thiếu cam đoan tính đúng sự thật hoặc chữ ký/xác nhận điện tử", "Chặn gửi và ghi nhận phiên bản nội dung đã xác nhận"],
  ],
  parentRecognition: [
    ["Thông tin trẻ", "Họ tên, ngày sinh, nơi sinh khác giữa tờ khai khai sinh và nhận cha/mẹ/con", "Dùng chung một bản ghi trẻ cho hai tờ khai"],
    ["Thông tin người nhận và người được nhận", "CCCD/hộ chiếu, ngày sinh hoặc quốc tịch không khớp giấy tờ", "Đối chiếu giấy tờ gốc và dữ liệu dân cư"],
    ["Quan hệ yêu cầu", "Chọn nhầm nhận cha, nhận mẹ hoặc nhận con", "Hiển thị sơ đồ quan hệ và xác nhận lại trước khi gửi"],
    ["Chứng cứ quan hệ", "Thiếu chứng cứ hoặc tài liệu không xác định rõ quan hệ cha/mẹ/con", "Yêu cầu tài liệu chứng minh phù hợp; phân luồng người làm chứng khi áp dụng"],
    ["Giấy chứng sinh", "Thông tin người mẹ/ngày sinh không khớp tờ khai", "So khớp tự động với dữ liệu khai sinh"],
    ["Tài liệu nước ngoài", "Thiếu hợp pháp hóa, bản dịch hoặc thỏa thuận quốc tịch khi có yếu tố nước ngoài", "Chỉ bật kiểm tra này cho hồ sơ có yếu tố nước ngoài"],
    ["Chữ ký của các bên", "Thiếu chữ ký/xác nhận cần thiết của người yêu cầu và bên liên quan", "Hiển thị danh sách chủ thể còn thiếu xác nhận"],
  ],
  mobile: [
    ["Họ tên trẻ", "Bỏ trống, viết tắt hoặc khác giấy chứng sinh", "Đối chiếu giấy chứng sinh ngay tại điểm lưu động"],
    ["Ngày sinh", "Sai định dạng/ngày không tồn tại hoặc không khớp", "Dùng DD/MM/YYYY và kiểm tra ngày hợp lệ"],
    ["Giới tính", "Không chọn hoặc mâu thuẫn giấy chứng sinh", "Xác nhận trực tiếp với người yêu cầu"],
    ["Nơi sinh/quê quán", "Nhầm nơi sinh với nơi đang thực hiện lưu động", "Ghi đúng địa điểm sinh và quê quán, không lấy vị trí tiếp nhận"],
    ["Thông tin cha, mẹ", "Họ tên hoặc số CCCD không khớp giấy tờ", "Đối chiếu giấy tờ gốc tại chỗ"],
    ["Giấy tờ thay giấy chứng sinh", "Thiếu người làm chứng/cam đoan trong trường hợp không có giấy chứng sinh", "Phân nhánh hồ sơ và yêu cầu tài liệu thay thế"],
    ["Chữ ký trên tờ khai/Phiếu tiếp nhận", "Người yêu cầu chưa ký hoặc cán bộ chưa xác nhận", "Kiểm tra đủ chữ ký trước khi rời điểm lưu động"],
  ],
};

const checkSetByCode = {
  "2.001023": "linked",
  "2.000986": "linked",
  "2.000635": "copy",
  "2.000522": "reregister",
  "2.000528": "foreign",
  "2.000547": "recordForeign",
  "1.004884": "reregister",
  "1.004772": "existingDocs",
  "1.003583": "mobile",
  "1.001695": "parentRecognition",
  "1.001193": "basic",
  "1.000893": "existingDocs",
  "1.000689": "parentRecognition",
  "1.000110": "foreign",
  "2.000712": "recordForeign",
  "1.001020": "foreign",
};

function tidy(value) {
  return String(value ?? "").replace(/\r/g, "").replace(/[ \t]+/g, " ").trim();
}

function agencies(detail) {
  const candidates = [
    detail.executingAgencies,
    ...(detail.unitGroupsExecuting ?? []).map((x) => x.name),
    ...(detail.departmentsExecuting ?? []).map((x) => x.name),
    ...(detail.departmentsAuthority ?? []).map((x) => x.name),
  ];
  return [...new Set(candidates.flatMap((x) => tidy(x).split(";")).map(tidy).filter(Boolean))];
}

function normalizeComponent(component, group) {
  return {
    group: tidy(group) || "Không ghi nhóm",
    name: tidy(component.name),
    code: tidy(component.code),
    original_quantity: Number(component.originalQty ?? 0),
    copy_quantity: Number(component.copyQty ?? 0),
    required_flag_from_source: Boolean(component.required),
    attachments: (component.attachments ?? []).map((a) => ({
      id: a.id,
      file_name: a.fileName,
      local_file: attachmentFiles[a.id] ?? null,
      api_endpoint: "https://dichvucong.gov.vn/api/v1/submitting/preview-attachment",
      api_method: "POST",
      api_payload: { fileId: a.id },
    })),
  };
}

function isForm(component) {
  const name = tidy(component.name).replace(/^[-+*]\s*/, "");
  return (
    /^(Tờ khai|Mẫu hộ tịch điện tử|Biểu mẫu|Văn bản yêu cầu)/i.test(name) ||
    (component.attachments ?? []).length > 0
  );
}

const procedures = raw.records.map(({ searchItem, detail, sourceUrl }) => {
  const documents = (detail.executionCases ?? []).flatMap((executionCase) =>
    (executionCase.profileComponents ?? []).map((component) =>
      normalizeComponent(component, executionCase.name),
    ),
  );
  const formComponents = (detail.executionCases ?? []).flatMap((executionCase) =>
    (executionCase.profileComponents ?? [])
      .filter(isForm)
      .map((component) => normalizeComponent(component, executionCase.name)),
  );
  const ruleSet = checks[checkSetByCode[detail.code]] ?? checks.basic;

  return {
    id: detail.id,
    code: detail.code,
    name: detail.name,
    state: detail.state,
    field: (detail.categoriesDetails ?? []).map((x) => x.name),
    promulgating_agency: detail.departmentPromulgateName || searchItem.departmentPromulgate,
    source_url: sourceUrl,
    source_search_url: raw.sourceSearchUrl,
    executing_agencies: agencies(detail),
    submission_places: submissionPlaces[detail.code] ?? agencies(detail),
    required_documents_full_source_list: documents,
    forms: formComponents,
    common_error_checks: ruleSet.map(([field, risk, suggested_check]) => ({
      field,
      risk,
      suggested_check,
      provenance: "Quy tắc tiền kiểm đề xuất, suy ra từ thành phần hồ sơ và trường dữ liệu; không phải thống kê lỗi do Cổng DVCQG công bố.",
    })),
    execution_methods: detail.executionMethods ?? [],
    requirements_and_conditions: tidy(detail.requirementsAndConditions),
    legal_bases: detail.legalBasisesDetails ?? [],
  };
});

const normalized = {
  dataset_name: "Thủ tục liên quan khai sinh trên Cổng Dịch vụ công Quốc gia",
  extracted_at: raw.extractedAt,
  source_search_url: raw.sourceSearchUrl,
  query: raw.query,
  expected_total: raw.total,
  extracted_total: procedures.length,
  caveats: [
    "Danh sách giấy tờ giữ đầy đủ mọi dòng thành phần hồ sơ mà API trả về, kể cả dòng hướng dẫn/điều kiện nằm trong cùng bảng.",
    "Cờ required của nguồn thường là false ngay cả với giấy tờ có tên 'phải nộp'; không dùng riêng cờ này để kết luận hồ sơ không bắt buộc.",
    "Chỉ 2 thủ tục có attachment trong dữ liệu tại thời điểm trích xuất. Các biểu mẫu còn lại được nguồn nêu tên nhưng không gắn tệp tải xuống.",
    "Các common_error_checks là bộ quy tắc tiền kiểm đề xuất cho demo AI, không phải số liệu thống kê lỗi chính thức.",
  ],
  procedures,
};

fs.writeFileSync("birth_procedures_normalized.json", JSON.stringify(normalized, null, 2));

function mdEscape(value) {
  return tidy(value).replace(/\|/g, "\\|");
}

const lines = [];
lines.push("# Dữ liệu 16 thủ tục liên quan đến khai sinh");
lines.push("");
lines.push(`- Nguồn tìm kiếm: [Cổng Dịch vụ công Quốc gia](${raw.sourceSearchUrl})`);
lines.push(`- Thời điểm trích xuất (UTC): ${raw.extractedAt}`);
lines.push(`- Kết quả: ${procedures.length}/${raw.total} thủ tục`);
lines.push("- Phạm vi: toàn bộ thành phần hồ sơ do API hiện hành trả về, biểu mẫu, cơ quan/nơi nộp và 7 quy tắc tiền kiểm đề xuất cho mỗi thủ tục.");
lines.push("");
lines.push("> Lưu ý: các mục “Lỗi/trường cần tiền kiểm” là thiết kế kiểm tra cho giải pháp AI, được suy ra từ trường dữ liệu và yêu cầu hồ sơ. Đây không phải thống kê lỗi chính thức của cơ quan nhà nước.");
lines.push("");
lines.push("## Danh mục nhanh");
lines.push("");
lines.push("| STT | Mã | Thủ tục | Link nguồn |");
lines.push("|---:|---|---|---|");
procedures.forEach((p, index) => {
  lines.push(`| ${index + 1} | ${p.code} | ${mdEscape(p.name)} | [Chi tiết DVCQG](${p.source_url}) |`);
});

procedures.forEach((p, index) => {
  lines.push("");
  lines.push(`## ${index + 1}. ${p.code} — ${p.name}`);
  lines.push("");
  lines.push(`Nguồn: [Trang chi tiết thủ tục trên DVCQG](${p.source_url})`);
  lines.push("");
  lines.push(`Cơ quan thực hiện: ${p.executing_agencies.join("; ") || "Nguồn không ghi rõ"}.`);
  lines.push("");
  lines.push("Nơi/hình thức nộp:");
  lines.push("");
  p.submission_places.forEach((place) => lines.push(`- ${place}`));
  lines.push("");
  lines.push("### Giấy tờ cần thiết — danh sách đầy đủ theo nguồn");
  lines.push("");
  if (p.required_documents_full_source_list.length === 0) {
    lines.push("- API không trả về dòng thành phần hồ sơ.");
  } else {
    let currentGroup = null;
    p.required_documents_full_source_list.forEach((doc) => {
      if (doc.group !== currentGroup) {
        currentGroup = doc.group;
        lines.push(`- **${currentGroup}**`);
      }
      const qty = `${doc.original_quantity} bản chính, ${doc.copy_quantity} bản sao`;
      lines.push(`  - ${doc.name} _(${qty})_`);
      doc.attachments.forEach((attachment) => {
        if (attachment.local_file) {
          lines.push(`    - Tệp gốc: [${attachment.file_name}](${attachment.local_file.replace(/\\/g, "/")})`);
        }
      });
    });
  }
  lines.push("");
  lines.push("### Biểu mẫu cần thiết");
  lines.push("");
  if (p.forms.length === 0) {
    lines.push("- API không gắn biểu mẫu/tệp biểu mẫu riêng cho thủ tục này.");
  } else {
    p.forms.forEach((form) => {
      lines.push(`- ${form.name}`);
      if (form.attachments.length === 0) {
        lines.push("  - Link tệp: nguồn hiện không cung cấp attachment; dùng biểu mẫu tương tác trên cổng hoặc nhận mẫu tại nơi tiếp nhận theo mô tả thủ tục.");
      }
      form.attachments.forEach((attachment) => {
        lines.push(`  - [Tải bản đã trích xuất: ${attachment.file_name}](${attachment.local_file.replace(/\\/g, "/")})`);
        lines.push(`  - Attachment ID: \`${attachment.id}\` (API nguồn dùng POST \`${attachment.api_endpoint}\`).`);
      });
    });
  }
  lines.push("");
  lines.push("### 7 lỗi/trường cần tiền kiểm");
  lines.push("");
  lines.push("| Trường | Lỗi/rủi ro | Kiểm tra hoặc gợi ý sửa |");
  lines.push("|---|---|---|");
  p.common_error_checks.forEach((check) => {
    lines.push(`| ${mdEscape(check.field)} | ${mdEscape(check.risk)} | ${mdEscape(check.suggested_check)} |`);
  });
});

lines.push("");
lines.push("## Ghi chú sử dụng cho hệ thống AI");
lines.push("");
lines.push("- Luôn hiển thị ngày cập nhật/trích xuất và link nguồn trên câu trả lời.");
lines.push("- Không suy luận giấy tờ là không bắt buộc chỉ vì trường `required=false`; cần đọc nội dung dòng và điều kiện trường hợp.");
lines.push("- Khi người dùng chọn địa phương, nên kiểm tra lại thẩm quyền, địa chỉ tiếp nhận và lệ phí trên cổng địa phương tại thời điểm nộp.");
lines.push("- Các tài liệu nước ngoài cần phân nhánh kiểm tra hợp pháp hóa/chứng nhận lãnh sự, bản dịch và trường hợp được miễn.");

fs.writeFileSync("birth_procedures_report.md", "\uFEFF" + lines.join("\n") + "\n");

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

const csvRows = [[
  "stt",
  "ma_thu_tuc",
  "ten_thu_tuc",
  "co_quan_thuc_hien",
  "noi_nop",
  "so_dong_ho_so",
  "bieu_mau",
  "7_truong_tien_kiem",
  "link_nguon",
]];
procedures.forEach((p, index) => {
  csvRows.push([
    index + 1,
    p.code,
    p.name,
    p.executing_agencies.join("; "),
    p.submission_places.join("; "),
    p.required_documents_full_source_list.length,
    p.forms.map((x) => x.name).join("; "),
    p.common_error_checks.map((x) => `${x.field}: ${x.risk}`).join("; "),
    p.source_url,
  ]);
});
fs.writeFileSync("birth_procedures_summary.csv", "\uFEFF" + csvRows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n");

console.log(`Built ${procedures.length} normalized procedures.`);
console.log("Wrote birth_procedures_normalized.json, birth_procedures_report.md, birth_procedures_summary.csv");
